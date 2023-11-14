using System.Text.Json;
using Energus.ChatBot.ApiService.Core.Options;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace Energus.ChatBot.ApiService.Services.Conversations;

public sealed class MongoChatHistoryRepository
{
    private readonly IMongoCollection<ChatThreadDocument> _threadCollection;
    private readonly IMongoCollection<ChatMessageDocument> _messageCollection;
    private readonly JsonSerializerOptions _serializerOptions = new(JsonSerializerDefaults.Web);
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<MongoChatHistoryRepository> _logger;

    public MongoChatHistoryRepository(
        IMongoDatabase database,
        IOptions<MongoChatStoreOptions> options,
        TimeProvider timeProvider,
        ILogger<MongoChatHistoryRepository> logger)
    {
        var storeOptions = options.Value;
        _threadCollection = database.GetCollection<ChatThreadDocument>(storeOptions.ThreadCollectionName);
        _messageCollection = database.GetCollection<ChatMessageDocument>(storeOptions.MessageCollectionName);
        _timeProvider = timeProvider;
        _logger = logger;
    }

    public async Task AddMessagesAsync(
        string threadId,
        string? userId,
        IReadOnlyList<ChatMessage> messages,
        CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(threadId);
        if (string.IsNullOrWhiteSpace(userId))
        {
            _logger.LogWarning("Skipping chat message persistence because user id is missing for thread {ThreadId}", threadId);
            return;
        }
        var resolvedUserId = userId!;

        if (messages.Count == 0)
        {
            return;
        }

        var now = _timeProvider.GetUtcNow().UtcDateTime;
        var filtered = messages.Where(message => !string.IsNullOrWhiteSpace(message.Text)).ToList();
        if (filtered.Count == 0)
        {
            return;
        }

        var toInsert = await SkipExistingMessagesAsync(threadId, resolvedUserId, filtered, cancellationToken);
        if (toInsert.Count == 0)
        {
            return;
        }

        var docs = new List<ChatMessageDocument>(toInsert.Count);
        for (var i = 0; i < toInsert.Count; i++)
        {
            var message = toInsert[i];
            docs.Add(new ChatMessageDocument
            {
                ThreadId = threadId,
                UserId = userId,
                Timestamp = now.AddMilliseconds(i),
                SerializedMessage = JsonSerializer.Serialize(message, _serializerOptions),
                Role = message.Role.ToString().ToLowerInvariant(),
                Content = message.Text ?? string.Empty
            });
        }

        try
        {
            await _messageCollection.InsertManyAsync(docs, cancellationToken: cancellationToken);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "Failed to persist chat messages to MongoDB for thread {ThreadId}", threadId);
            return;
        }

        await UpsertThreadMetadataAsync(threadId, resolvedUserId, toInsert, now, cancellationToken);
    }

    public async Task<IReadOnlyList<ChatThreadSummary>> ListThreadsAsync(string? userId, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Array.Empty<ChatThreadSummary>();
        }

        var filter = string.IsNullOrWhiteSpace(userId)
            ? FilterDefinition<ChatThreadDocument>.Empty
            : Builders<ChatThreadDocument>.Filter.Eq(x => x.UserId, userId);

        var docs = await _threadCollection
            .Find(filter)
            .SortByDescending(x => x.UpdatedAt)
            .ToListAsync(cancellationToken);

        return docs
            .Select(doc => new ChatThreadSummary(
                doc.ThreadId,
                string.IsNullOrWhiteSpace(doc.Title) ? "New chat" : doc.Title,
                doc.UpdatedAt,
                doc.LastMessagePreview))
            .ToList();
    }

    public async Task<IReadOnlyList<ChatMessage>> GetChatMessagesAsync(string threadId, string? userId, CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(threadId);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Array.Empty<ChatMessage>();
        }

        try
        {
            var filter = BuildMessageFilter(threadId, userId);
            var docs = await _messageCollection
                .Find(filter)
                .SortBy(x => x.Timestamp)
                .ToListAsync(cancellationToken);

            if (docs.Count == 0)
            {
                return Array.Empty<ChatMessage>();
            }

            var results = new List<ChatMessage>(docs.Count);
            foreach (var doc in docs)
            {
                var message = DeserializeMessage(doc);
                if (message is not null)
                {
                    results.Add(message);
                }
            }

            return results;
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "Failed to recover chat messages from MongoDB for thread {ThreadId}", threadId);
            return Array.Empty<ChatMessage>();
        }
    }

    public async Task<IReadOnlyList<ChatMessageSummary>> GetMessageSummariesAsync(
        string threadId,
        string? userId,
        CancellationToken cancellationToken)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(threadId);
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Array.Empty<ChatMessageSummary>();
        }

        var filter = BuildMessageFilter(threadId, userId);
        var docs = await _messageCollection
            .Find(filter)
            .SortBy(x => x.Timestamp)
            .ToListAsync(cancellationToken);

        if (docs.Count == 0)
        {
            return Array.Empty<ChatMessageSummary>();
        }

        var results = new List<ChatMessageSummary>(docs.Count);
        foreach (var doc in docs)
        {
            if (!string.IsNullOrWhiteSpace(doc.Role) || !string.IsNullOrWhiteSpace(doc.Content))
            {
                results.Add(new ChatMessageSummary(
                    doc.Role ?? "assistant",
                    doc.Content ?? string.Empty));
                continue;
            }

            if (string.IsNullOrWhiteSpace(doc.SerializedMessage))
            {
                continue;
            }

            var message = JsonSerializer.Deserialize<ChatMessage>(doc.SerializedMessage, _serializerOptions);
            if (message is null)
            {
                continue;
            }

            results.Add(new ChatMessageSummary(
                message.Role.ToString().ToLowerInvariant(),
                message.Text ?? string.Empty));
        }

        return results;
    }

    public Task<string> CreateThreadAsync(string? userId, string? title, CancellationToken cancellationToken)
    {
        _ = userId;
        _ = title;
        _ = cancellationToken;
        var threadId = Guid.NewGuid().ToString("N");
        return Task.FromResult(threadId);
    }

    private async Task UpsertThreadMetadataAsync(
        string threadId,
        string? userId,
        IReadOnlyList<ChatMessage> messages,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var preview = messages
            .Select(m => m.Text)
            .LastOrDefault(text => !string.IsNullOrWhiteSpace(text));
        preview = TrimPreview(preview);

        var title = messages
            .Where(m => m.Role == ChatRole.User)
            .Select(m => m.Text)
            .FirstOrDefault(text => !string.IsNullOrWhiteSpace(text));
        title = TrimTitle(title);

        var filter = Builders<ChatThreadDocument>.Filter.Eq(x => x.ThreadId, threadId);
        var update = Builders<ChatThreadDocument>.Update
            .Set(x => x.UpdatedAt, now)
            .Set(x => x.LastMessagePreview, preview)
            .SetOnInsert(x => x.ThreadId, threadId)
            .SetOnInsert(x => x.UserId, userId)
            .SetOnInsert(x => x.CreatedAt, now)
            .SetOnInsert(x => x.Title, title ?? "New chat");

        try
        {
            await _threadCollection.UpdateOneAsync(
                filter,
                update,
                new UpdateOptions { IsUpsert = true },
                cancellationToken);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "Failed to update chat thread metadata in MongoDB for thread {ThreadId}", threadId);
        }
    }

    private static FilterDefinition<ChatMessageDocument> BuildMessageFilter(string threadId, string? userId)
    {
        return Builders<ChatMessageDocument>.Filter.And(
            Builders<ChatMessageDocument>.Filter.Eq(x => x.ThreadId, threadId),
            Builders<ChatMessageDocument>.Filter.Eq(x => x.UserId, userId));
    }

    private async Task<IReadOnlyList<ChatMessage>> SkipExistingMessagesAsync(
        string threadId,
        string userId,
        IReadOnlyList<ChatMessage> incoming,
        CancellationToken cancellationToken)
    {
        if (incoming.Count == 0)
        {
            return Array.Empty<ChatMessage>();
        }

        IReadOnlyList<ChatMessageSummary> tail;
        try
        {
            tail = await GetTailMessageSummariesAsync(threadId, userId, incoming.Count, cancellationToken);
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "Failed to check existing chat messages for thread {ThreadId}", threadId);
            return incoming;
        }

        if (tail.Count == 0)
        {
            return incoming;
        }

        var overlap = FindOverlap(tail, incoming);
        if (overlap <= 0)
        {
            return incoming;
        }

        return incoming.Skip(overlap).ToList();
    }

    private async Task<IReadOnlyList<ChatMessageSummary>> GetTailMessageSummariesAsync(
        string threadId,
        string userId,
        int count,
        CancellationToken cancellationToken)
    {
        if (count <= 0)
        {
            return Array.Empty<ChatMessageSummary>();
        }

        var filter = BuildMessageFilter(threadId, userId);
        var docs = await _messageCollection
            .Find(filter)
            .SortByDescending(x => x.Timestamp)
            .Limit(count)
            .ToListAsync(cancellationToken);

        if (docs.Count == 0)
        {
            return Array.Empty<ChatMessageSummary>();
        }

        docs.Reverse();
        var results = new List<ChatMessageSummary>(docs.Count);
        foreach (var doc in docs)
        {
            var summary = BuildMessageSummary(doc);
            if (summary is not null)
            {
                results.Add(summary);
            }
        }

        return results;
    }

    private static int FindOverlap(IReadOnlyList<ChatMessageSummary> tail, IReadOnlyList<ChatMessage> incoming)
    {
        var max = Math.Min(tail.Count, incoming.Count);
        for (var match = max; match > 0; match--)
        {
            var offset = tail.Count - match;
            var isMatch = true;
            for (var i = 0; i < match; i++)
            {
                if (!IsSameMessage(tail[offset + i], incoming[i]))
                {
                    isMatch = false;
                    break;
                }
            }

            if (isMatch)
            {
                return match;
            }
        }

        return 0;
    }

    private static bool IsSameMessage(ChatMessageSummary existing, ChatMessage incoming)
    {
        var role = incoming.Role.ToString().ToLowerInvariant();
        var content = incoming.Text ?? string.Empty;
        return string.Equals(existing.Role, role, StringComparison.OrdinalIgnoreCase)
            && string.Equals(existing.Content ?? string.Empty, content, StringComparison.Ordinal);
    }

    private ChatMessageSummary? BuildMessageSummary(ChatMessageDocument doc)
    {
        if (!string.IsNullOrWhiteSpace(doc.Role) || !string.IsNullOrWhiteSpace(doc.Content))
        {
            return new ChatMessageSummary(
                doc.Role ?? "assistant",
                doc.Content ?? string.Empty);
        }

        if (string.IsNullOrWhiteSpace(doc.SerializedMessage))
        {
            return null;
        }

        var message = JsonSerializer.Deserialize<ChatMessage>(doc.SerializedMessage, _serializerOptions);
        if (message is null)
        {
            return null;
        }

        return new ChatMessageSummary(
            message.Role.ToString().ToLowerInvariant(),
            message.Text ?? string.Empty);
    }

    private ChatMessage? DeserializeMessage(ChatMessageDocument doc)
    {
        if (!string.IsNullOrWhiteSpace(doc.SerializedMessage))
        {
            var message = JsonSerializer.Deserialize<ChatMessage>(doc.SerializedMessage, _serializerOptions);
            if (message is not null)
            {
                return message;
            }
        }

        if (string.IsNullOrWhiteSpace(doc.Role) && string.IsNullOrWhiteSpace(doc.Content))
        {
            return null;
        }

        var role = ChatRole.Assistant;
        if (!string.IsNullOrWhiteSpace(doc.Role)
            && Enum.TryParse<ChatRole>(doc.Role, true, out var parsed))
        {
            role = parsed;
        }

        return new ChatMessage(role, doc.Content ?? string.Empty);
    }

    private static string? TrimPreview(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        text = text.Trim();
        return text.Length <= 200 ? text : text[..200];
    }

    private static string? TrimTitle(string? text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return null;
        }

        text = text.Trim();
        return text.Length <= 80 ? text : text[..80];
    }
}

public sealed record ChatThreadSummary(
    string ThreadId,
    string Title,
    DateTime UpdatedAt,
    string? LastMessagePreview);

public sealed record ChatMessageSummary(
    string Role,
    string Content);
