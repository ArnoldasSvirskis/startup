using Microsoft.Agents.AI;

namespace Energus.EnNerio.Assistant.Agents.Abstractions;

public abstract class CustomAIAgent
{
    public abstract Task<AIAgent> CreateAsync(CancellationToken cancellationToken);
}
