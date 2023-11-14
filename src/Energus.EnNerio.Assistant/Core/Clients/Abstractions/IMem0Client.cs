using Microsoft.Extensions.AI;

namespace Energus.EnNerio.Assistant.Core.Clients.Abstractions;

public interface IMem0Client
{
    Task AddMemoriesAsync(string userId, string threadId, IEnumerable<ChatMessage> messages, CancellationToken cancellationToken);

    Task<IReadOnlyList<ChatMessage>> GetMemoriesAsync(string userId, string threadId, CancellationToken cancellationToken);
}
