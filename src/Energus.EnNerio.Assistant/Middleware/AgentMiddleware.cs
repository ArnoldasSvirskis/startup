using Energus.EnNerio.Assistant.Agents.Abstractions;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;
using System.Runtime.CompilerServices;

namespace Energus.EnNerio.Assistant.Middleware;

public class AgentMiddleware(ILogger<CustomAIAgent> logger)
{
    public static Task<AgentRunResponse> PassThroughRunMiddleware(
        IEnumerable<ChatMessage> messages,
        AgentThread? thread,
        AgentRunOptions? options,
        AIAgent innerAgent,
        CancellationToken cancellationToken)
    {
        return innerAgent.RunAsync(messages, thread, options, cancellationToken);
    }

    public static async IAsyncEnumerable<AgentRunResponseUpdate> PassThroughRunStreamingMiddleware(
        IEnumerable<ChatMessage> messages,
        AgentThread? thread,
        AgentRunOptions? options,
        AIAgent innerAgent,
        [EnumeratorCancellation] CancellationToken cancellationToken)
    {
        await foreach (var update in innerAgent.RunStreamingAsync(messages, thread, options, cancellationToken))
        {
            yield return update;
        }
    }

    public async ValueTask<object?> LogFunctionCallsMiddleware(
        AIAgent agent,
        FunctionInvocationContext context,
        Func<FunctionInvocationContext, CancellationToken, ValueTask<object?>> next,
        CancellationToken cancellationToken)
    {
        logger.LogInformation("Invoking tool {FunctionName}", context.Function.Name);
        try
        {
            var result = await next(context, cancellationToken);
            logger.LogInformation("Tool {FunctionName} succeeded", context.Function.Name);
            return result;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Tool {FunctionName} failed", context.Function.Name);
            throw;
        }
    }
}
