using Energus.ChatBot.ApiService.Core.Clients.Abstractions;
using Energus.ChatBot.ApiService.Core.Options;
using Energus.ChatBot.ApiService.Extensions;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Options;
using ModelContextProtocol.Client;

namespace Energus.ChatBot.ApiService.Core.Clients;

public class AnalyticsMcpClient(
    IOptions<ChatBotSettings> options,
    ILogger<AnalyticsMcpClient> logger) : IMcpClient
{
    public McpClient McpClient { get; private set; }

    public List<AITool> LoadedTools { get; private set; }

    public async Task CreateMcpClientAsync(CancellationToken ct)
    {
        var endpoint = new Uri(options.Value.AnalyticsMcpEndpoint);
        logger.LogInformation("Connecting to MCP endpoint {Endpoint}", endpoint);

        var transportOptions = new HttpClientTransportOptions
        {
            Endpoint = endpoint,
            TransportMode = HttpTransportMode.AutoDetect
        };

        IClientTransport clientTransport = new HttpClientTransport(transportOptions);

        McpClient =  await McpClient.CreateAsync(clientTransport, cancellationToken: ct);
        LoadedTools = [.. await McpClient.LoadToolsAsync(endpoint, logger, ct)];
    }
}
