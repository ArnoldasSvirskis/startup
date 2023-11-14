using Energus.EnNerio.Assistant.Models;

namespace Energus.EnNerio.Assistant.Services.Abstractions;

public interface IChatHistoryService
{
    Task<IReadOnlyList<ChatThreadResponse>> ListChatsAsync(string? userId, CancellationToken cancellationToken);

    Task<IReadOnlyList<ChatMessageResponse>> GetMessagesAsync(string threadId, string? userId, CancellationToken cancellationToken);
}
