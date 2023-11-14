using Energus.EnNerio.Assistant.Core.Clients;
using Energus.EnNerio.Assistant.Core.Clients.Abstractions;
using Energus.EnNerio.Assistant.Core.Options;
using Energus.EnNerio.Assistant.Services;
using Energus.Core.Services.Abstractions;
using Microsoft.Agents.AI.Mem0;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Options;
using OpenAI.Chat;
using System.ClientModel;
using System.Net.Http.Headers;
using Energus.EnNerio.Assistant.Services.Abstractions;
using Energus.EnNerio.Assistant.Controllers;
using Energus.EnNerio.Assistant.Agents;
using Energus.EnNerio.Assistant.Infrastructure.Persistence;
using Energus.EnNerio.Assistant.Infrastructure.Persistence.Abstractions;

namespace Energus.EnNerio.Assistant.Extensions;

public static class ServiceCollectionExtensions
{
    public static void ConfigureServices(this IServiceCollection services)
    {
        services.AddKeyedSingleton<IMcpClient>("analytics", (sp, _) => ActivatorUtilities.CreateInstance<AnalyticsMcpClient>(sp));

        services.AddScoped<IUserContext, UserContext>();

        services.AddHttpClient("mem0", (sp, client) =>
        {
            var mem0 = sp.GetRequiredService<IOptions<Mem0Options>>().Value;
            client.BaseAddress = new Uri(string.IsNullOrWhiteSpace(mem0.BaseUrl) ? "https://api.mem0.ai" : mem0.BaseUrl);
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Token", mem0.ApiKey);
            client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        });

        services.AddSingleton(sp =>
        {
            var mem0 = sp.GetRequiredService<IOptions<Mem0Options>>().Value;
            return new Mem0ProviderOptions
            {
                ApplicationId = mem0.AppId,
                AgentId = mem0.AgentId,
                ContextPrompt = "Relevant memories from past interactions:"
            };
        });

        services.AddSingleton<OrhestrationAgent>();

        services.AddSingleton<IMongoChatHistoryRepository, MongoChatHistoryRepository>();
        services.AddHostedService<MongoChatStoreInitializer>();


        services.AddScoped<IChatHistoryService, ChatHistoryService>();
    }



    public static void ConfigureChatClientServices(this IServiceCollection services)
    {
        services.AddKeyedChatClient(Constants.OpenAiGpt51, (sp) =>
        {
            var settings = sp.GetRequiredService<IOptions<ChatBotSettings>>().Value;
            var client = settings.ChatClients.First(cs => cs.Model == Constants.OpenAiGpt51);
            var apiKey = client.ApiKey == ""
                ? Environment.GetEnvironmentVariable("OPENAI_API_KEY")
                : client.ApiKey;
            return apiKey == null
                ? throw new InvalidOperationException("OpenAI API key is not set.")
                : new ChatClient(client.Model, new ApiKeyCredential(apiKey)).AsIChatClient();
        });

        services.AddKeyedChatClient(Constants.AnthropicClaudeHaiku45, (sp) =>
        {
            var settings = sp.GetRequiredService<IOptions<ChatBotSettings>>().Value;
            var client = settings.ChatClients.First(cs => cs.Model == Constants.AnthropicClaudeHaiku45);
            var apiKey = client.ApiKey == ""
                ? Environment.GetEnvironmentVariable("ANTHROPIC_API_KEY")
                : client.ApiKey;
            return apiKey == null
                ? throw new InvalidOperationException("Anthropic API key is not set.")
                : new ChatClient(client.Model, new ApiKeyCredential(apiKey)).AsIChatClient();
        });
    }
}
