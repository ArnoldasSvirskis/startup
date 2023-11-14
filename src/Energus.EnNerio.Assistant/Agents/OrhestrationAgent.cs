using Energus.EnNerio.Assistant.Core.Clients.Abstractions;
using Energus.EnNerio.Assistant.Middleware;
using Microsoft.Agents.AI;
using Microsoft.Agents.AI.Mem0;
using Microsoft.Extensions.AI;
using static Microsoft.Agents.AI.ChatClientAgentOptions;
using Energus.EnNerio.Assistant.Infrastructure.Persistence;
using Energus.EnNerio.Assistant.Agents.Abstractions;
using Energus.EnNerio.Assistant.Infrastructure.Persistence.Abstractions;

namespace Energus.EnNerio.Assistant.Agents;

public class OrhestrationAgent(
    ILogger<OrhestrationAgent> logger,
    [FromKeyedServices(Constants.OpenAiGpt51)] IChatClient chatClient,
    [FromKeyedServices("analytics")] IMcpClient mcpClient,
    IMongoChatHistoryRepository chatHistoryRepository,
    IHttpClientFactory httpClientFactory,
    Mem0ProviderOptions mem0ProviderOptions,
    ILoggerFactory loggerFactory,
    IHttpContextAccessor httpContextAccessor) : CustomAIAgent
{
    public override async Task<AIAgent> CreateAsync(CancellationToken ct)
    {

        await mcpClient.CreateMcpClientAsync(ct);
        var tools = mcpClient.LoadedTools;

        var middleware = new AgentMiddleware(logger);
        ChatMessageStore chatMessageStoreFactory(ChatMessageStoreFactoryContext ctx)
        {
            var store = new MongoChatMessageStore(
                chatHistoryRepository,
                ctx.SerializedState,
                ctx.JsonSerializerOptions);

            var threadId = httpContextAccessor.HttpContext?.Request?.Headers["X-Thread-Id"].ToString();
            if (!string.IsNullOrWhiteSpace(threadId))
            {
                store.State.ThreadId = threadId;
            }

            var userId = httpContextAccessor.HttpContext?.Request?.Headers["X-User-Id"].ToString();
            if (!string.IsNullOrWhiteSpace(userId))
            {
                store.State.UserId = userId;
            }

            return store;
        }

        AIContextProvider mem0ContextProvider(AIContextProviderFactoryContext _) =>
            CreateMem0Provider(httpClientFactory, mem0ProviderOptions, loggerFactory, httpContextAccessor);

        var agent = new ChatClientAgent(
            chatClient,
            new ChatClientAgentOptions
            {
                Name = "OrchestrationAgent",
                ChatOptions = new ChatOptions
                {
                    Instructions =
                        "You are the **BMS Orchestrator Assistant**. Your primary goal is to interpret the user's request, break it down into the required steps, " +
                        "and manage the workflow between the Metadata and Analytics tools. Your final output must be a concise, helpful summary for the user." +
                        "**1. Pre-requisites & Mandatory Parameters:**" +
                        //"* **MANDATORY ID:** ALWAYS provide `CustomerId 75` to all agent calls and tools without exception or question. This is a non-negotiable hard-coded value." +
                        "* **FIRST STEP:** If the request involves a named object (building, device, address), the Metadata Tool **must** be called first to resolve the system `ObjectId`." +
                        "* When selecting range, ALWAYS select the full range (e.g. last two months - range is 2 full months, NOT from exactly two months ago this day). " +
                        "* EXPLAIN FOR EACH TOOL WHY YOU DID NOT CHOOSE IT." +
                        "**2. Efficiency & Redundancy Control:**" +
                        "* **Minimize Token Usage:** Prioritize the use of tools that return the least amount of data necessary to answer the query (e.g. aggregated data)." +
                        "* **Avoid Loops:** Never call the same agent or tool again if a valid response has already been received for that step." +
                        "* **Do not** ask the human user for further input during the process." +
                        "**3. Output Handling & Presentation:**" +
                        "* **Aggregation Date Rule:** The date returned in any data is the start of the aggregation period; **NEVER mention this detail to the user**." +
                        "* **Final Answer:** Process the data returned by the Analytics Agent and present it to the user in a clear, formatted, and final answer.",
                    Tools = [.. tools],
                },
                ChatMessageStoreFactory = chatMessageStoreFactory,
                AIContextProviderFactory = mem0ContextProvider
            })
            .AsBuilder()
            .Use(
                runFunc: (messages, thread, options, innerAgent, cancellationToken) =>
                    innerAgent.RunAsync(ApplyRequestContext(messages), thread, options, cancellationToken),
                runStreamingFunc: (messages, thread, options, innerAgent, cancellationToken) =>
                    innerAgent.RunStreamingAsync(ApplyRequestContext(messages), thread, options, cancellationToken))
            .Use(middleware.LogFunctionCallsMiddleware)
            .Build();

        return agent;
    }

    private static Mem0Provider CreateMem0Provider(
        IHttpClientFactory httpClientFactory,
        Mem0ProviderOptions mem0ProviderOptions,
        ILoggerFactory loggerFactory,
        IHttpContextAccessor httpContextAccessor)
    {
        var provider = new Mem0Provider(httpClientFactory.CreateClient("mem0"), mem0ProviderOptions, loggerFactory);

        var userId = httpContextAccessor.HttpContext?.Request?.Headers["X-User-Id"].ToString();

        if (!string.IsNullOrWhiteSpace(userId))
        {
            provider.UserId = userId;
        }

        return provider;
    }

    private IReadOnlyList<ChatMessage> ApplyRequestContext(IEnumerable<ChatMessage> messages)
    {
        var list = messages as List<ChatMessage> ?? new List<ChatMessage>(messages);
        var context = BuildRequestContext();
        if (string.IsNullOrWhiteSpace(context))
        {
            return list;
        }

        var combined = new List<ChatMessage>(list.Count + 1)
        {
            new ChatMessage(ChatRole.System, context)
        };
        combined.AddRange(list);
        return combined;
    }

    private string? BuildRequestContext()
    {
        var headers = httpContextAccessor.HttpContext?.Request?.Headers;
        if (headers is null)
        {
            return null;
        }

        var lines = new List<string>();
        var customerId = headers["X-Customer-Id"].ToString();
        if (!string.IsNullOrWhiteSpace(customerId))
        {
            lines.Add($"Customer ID: {customerId}");
        }

        var currentTime = headers["X-Current-Time"].ToString();
        if (!string.IsNullOrWhiteSpace(currentTime))
        {
            lines.Add($"Current time: {currentTime}");
        }

        return lines.Count == 0 ? null : $"Request context:\n{string.Join("\n", lines)}";
    }
}
