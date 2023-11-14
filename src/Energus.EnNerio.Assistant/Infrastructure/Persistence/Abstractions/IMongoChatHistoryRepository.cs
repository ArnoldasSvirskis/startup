using Microsoft.Extensions.AI;

namespace Energus.EnNerio.Assistant.Infrastructure.Persistence.Abstractions;

public interface IMongoChatHistoryRepository
{
    public Task AddMessagesAsync(
        string threadId,
        string? userId,
        IReadOnlyList<ChatMessage> messages,
        CancellationToken cancellationToken);

    public Task<IReadOnlyList<ChatThreadSummary>> ListThreadsAsync(string? userId, CancellationToken cancellationToken);

    public Task<IReadOnlyList<ChatMessage>> GetChatMessagesAsync(
        string threadId,
        string? userId,
        CancellationToken cancellationToken);

    public Task<IReadOnlyList<ChatMessageSummary>> GetMessageSummariesAsync(
        string threadId,
        string? userId,
        CancellationToken cancellationToken);
}