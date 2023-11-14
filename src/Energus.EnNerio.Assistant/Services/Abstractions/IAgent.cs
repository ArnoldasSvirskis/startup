using Microsoft.Agents.AI;

namespace Energus.EnNerio.Assistant.Services.Abstractions;

public interface IAgent
{
    Task<AIAgent> CreateAsync(CancellationToken cancellationToken);
}
