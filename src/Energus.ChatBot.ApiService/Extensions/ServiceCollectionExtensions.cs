using Energus.ChatBot.ApiService.Core.Options;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Options;
using OpenAI.Chat;
using System.ClientModel;

namespace Energus.ChatBot.ApiService.Extensions;

public static class ServiceCollectionExtensions
{
    public static void ConfigureServices(this IServiceCollection services)
    {
        // Register domain services here when needed.
    }

    public static void ConfigureChatClientServices(this IServiceCollection services)
    {
        services.AddKeyedChatClient(Constants.OpenAiGpt51, (sp) =>
        {
            var settings = sp.GetRequiredService<IOptions<ChatBotSettings>>().Value;
            var client = settings.ChatClients.First(cs => cs.Model == Constants.OpenAiGpt51);

            return new ChatClient(client.Model, new ApiKeyCredential(client.ApiKey)).AsIChatClient();
        });

        services.AddKeyedChatClient(Constants.AnthropicClaudeHaiku45, (sp) =>
        {
            var settings = sp.GetRequiredService<IOptions<ChatBotSettings>>().Value;
            var client = settings.ChatClients.First(cs => cs.Model == Constants.AnthropicClaudeHaiku45);

            return new ChatClient(client.Model, new ApiKeyCredential(client.ApiKey)).AsIChatClient();
        });
    }
}
