using Microsoft.Extensions.AI;
using ModelContextProtocol.Client;

namespace Energus.EnNerio.Assistant.Core.Clients.Abstractions;

public interface IMcpClient
{
    public McpClient McpClient { get; }

    public List<AITool> LoadedTools { get; }

    public Task CreateMcpClientAsync(CancellationToken cancellationToken);
}
