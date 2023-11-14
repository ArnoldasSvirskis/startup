using Microsoft.Extensions.AI;
using ModelContextProtocol.Client;

namespace Energus.ChatBot.ApiService.Core.Clients.Abstractions;

public interface IMcpClient
{
    public McpClient McpClient { get; }

    public List<AITool> LoadedTools { get; }

    public Task CreateMcpClientAsync(CancellationToken cancellationToken);
}
