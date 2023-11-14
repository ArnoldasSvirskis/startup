using Energus.EnNerio.Assistant.Infrastructure.Persistence.Abstractions;
using Energus.EnNerio.Assistant.Models;
using Energus.EnNerio.Assistant.Services.Abstractions;

namespace Energus.EnNerio.Assistant.Services;

public sealed class ChatHistoryService(
    IMongoChatHistoryRepository history,
    IHttpContextAccessor httpContextAccessor) : IChatHistoryService
{
    private const string UserIdHeader = "X-User-Id";

    public async Task<IReadOnlyList<ChatThreadResponse>> ListChatsAsync(
        string? userId,
        CancellationToken cancellationToken)
    {
        var resolvedUserId = ResolveUserId(userId);
        if (string.IsNullOrWhiteSpace(resolvedUserId))
        {
            return [];
        }

        var threads = await history.ListThreadsAsync(resolvedUserId, cancellationToken);

        return [.. threads.Select(t => new ChatThreadResponse(t.ThreadId, t.Title, t.UpdatedAt, t.LastMessagePreview))];
    }

    public async Task<IReadOnlyList<ChatMessageResponse>> GetMessagesAsync(
        string threadId,
        string? userId,
        CancellationToken cancellationToken)
    {
        var resolvedUserId = ResolveUserId(userId);
        if (string.IsNullOrWhiteSpace(resolvedUserId))
        {
            return [];
        }

        var messages = await history.GetMessageSummariesAsync(threadId, resolvedUserId, cancellationToken);

        return [.. messages.Select(m => new ChatMessageResponse(m.Role, m.Content))];
    }

    private string? ResolveUserId(string? userId)
    {
        var headerValue = httpContextAccessor.HttpContext?.Request?.Headers[UserIdHeader].ToString();
        if (!string.IsNullOrWhiteSpace(headerValue))
        {
            return headerValue;
        }

        return string.IsNullOrWhiteSpace(userId) ? null : userId;
    }
}
