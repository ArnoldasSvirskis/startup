using Energus.ChatBot.ApiService;
using Energus.ChatBot.ApiService.Core.Clients;
using Energus.ChatBot.ApiService.Core.Clients.Abstractions;
using Energus.ChatBot.ApiService.Core.Options;
using Energus.ChatBot.ApiService.Extensions;
using Energus.ChatBot.ApiService.Services.Abstractions;
using Energus.ChatBot.ApiService.Services.Agents;
using Energus.ChatBot.ApiService.Services.Conversations;
using Energus.ChatBot.ApiService.Services.Threads;
using Microsoft.Agents.AI;
using Microsoft.Agents.AI.DevUI;
using Microsoft.Agents.AI.Hosting.AGUI.AspNetCore;
using Microsoft.Agents.AI.Mem0;
using Microsoft.Extensions.Options;
using MongoDB.Driver;
using Serilog;
using System.Net.Http.Headers;

try
{
    var builder = WebApplication.CreateBuilder(args);

    builder.AddServiceDefaults();

    builder.Services.AddOptions<ChatBotSettings>()
        .Bind(builder.Configuration.GetSection(ChatBotSettings.SectionName))
        .ValidateDataAnnotations()
        .ValidateOnStart();

    builder.Services.AddOptions<Mem0Options>()
        .Bind(builder.Configuration.GetSection(Mem0Options.SectionName))
        .ValidateDataAnnotations()
        .ValidateOnStart();

    builder.Services.AddOptions<MongoChatStoreOptions>()
        .Bind(builder.Configuration.GetSection(MongoChatStoreOptions.SectionName));

    builder.Services.AddSingleton(sp => sp.GetRequiredService<IOptions<ChatBotSettings>>().Value);
    builder.Services.ConfigureChatClientServices();

    builder.Services.AddSingleton(TimeProvider.System);
    builder.Services.AddKeyedSingleton<IMcpClient>("analytics", (sp, _) => ActivatorUtilities.CreateInstance<AnalyticsMcpClient>(sp));
    builder.Services.AddSingleton<IThreadStore, InMemoryThreadStore>();
    var mongoConnection = builder.Configuration.GetConnectionString("mongo")
        ?? builder.Configuration.GetConnectionString("mongodb")
        ?? "mongodb://localhost:27017";
    builder.Services.AddSingleton<IMongoClient>(_ => new MongoClient(mongoConnection));
    builder.Services.AddSingleton(sp =>
    {
        var options = sp.GetRequiredService<IOptions<MongoChatStoreOptions>>().Value;
        return sp.GetRequiredService<IMongoClient>().GetDatabase(options.DatabaseName);
    });
    builder.Services.AddHttpClient("mem0", (sp, client) =>
    {
        var mem0 = sp.GetRequiredService<IOptions<Mem0Options>>().Value;
        client.BaseAddress = new Uri(string.IsNullOrWhiteSpace(mem0.BaseUrl) ? "https://api.mem0.ai" : mem0.BaseUrl);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Token", mem0.ApiKey);
        client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
    });
    builder.Services.AddSingleton(sp =>
    {
        var mem0 = sp.GetRequiredService<IOptions<Mem0Options>>().Value;
        return new Mem0ProviderOptions
        {
            ApplicationId = mem0.AppId,
            AgentId = mem0.AgentId,
            ContextPrompt = "Relevant memories from past interactions:"
        };
    });
    builder.Services.AddSingleton<IAgent, OrhestrationAgent>();
    builder.Services.AddSingleton<IAgentService, AgentService>();
    builder.Services.AddSingleton<MongoChatHistoryRepository>();
    builder.Services.AddHostedService<MongoChatStoreInitializer>();

    builder.Services.AddControllers();
    builder.Services.AddHttpContextAccessor();
    
    // Allow any origin for the React frontend (running on different port in Dev)
    builder.Services.AddCors(options =>
    {
        options.AddDefaultPolicy(policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
    });

    builder.Services.AddOpenAIResponses();
    builder.Services.AddOpenAIConversations();

    var app = builder.Build();

    app.UseCors();
    app.MapControllers();
    
    app.MapOpenAIResponses();
    app.MapOpenAIConversations();

    Func<IServiceProvider, AIAgent> agent = sp =>
    {
        var agent = sp.GetRequiredService<IAgent>();

        return agent.CreateAsync(CancellationToken.None).Result;
    };
    app.MapAGUI("/orchestration-agent", agent(app.Services));

    if (builder.Environment.IsDevelopment())
    {
        // Map DevUI endpoint to /devui
        app.MapDevUI();
    }

    await app.RunAsync();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application failed to start");
    Environment.Exit(1);
}
finally
{
    await Log.CloseAndFlushAsync();
}
