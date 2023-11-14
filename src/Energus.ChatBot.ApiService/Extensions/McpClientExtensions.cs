using Energus.ChatBot.ApiService.Core.Clients.Abstractions;
using Microsoft.Extensions.AI;
using ModelContextProtocol.Client;

namespace Energus.ChatBot.ApiService.Extensions;

public static class McpClientExtensions
{
    public static async Task<IEnumerable<AITool>> LoadToolsAsync(this McpClient mcpClient, Uri endpoint, ILogger<IMcpClient> logger, CancellationToken ct)
    {
        var tools = await mcpClient.ListToolsAsync(cancellationToken: ct);
        var toolCount = tools.Count;

        logger.LogInformation("MCP provided {ToolCount} tools", toolCount);

        if (toolCount == 0)
        {
            logger.LogWarning("No tools discovered from MCP endpoint {0}", endpoint);
        }

        return tools.Cast<AITool>();
    }
}
