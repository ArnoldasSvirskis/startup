using Microsoft.Agents.AI;

namespace Energus.ChatBot.ApiService.Services.Abstractions;

public interface IAgent
{
    Task<AIAgent> CreateAsync(CancellationToken cancellationToken);
}
