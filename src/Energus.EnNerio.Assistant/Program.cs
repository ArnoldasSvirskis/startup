using Energus.EnNerio.Assistant.Agents;
using Energus.EnNerio.Assistant.Core.Options;
using Energus.EnNerio.Assistant.Extensions;
using Energus.Logger.Extensions;
using Energus.MongoDB.Extensions;
using Energus.RestApi.Extensions;
using Microsoft.Agents.AI.Hosting.AGUI.AspNetCore;
using Serilog;

try
{
    var builder = WebApplication.CreateBuilder(args);

    builder.Host.AddEnergusLogger();

    builder.Services.AddOptions<ChatBotSettings>()
        .Bind(builder.Configuration.GetSection(ChatBotSettings.SectionName))
        .ValidateDataAnnotations()
        .ValidateOnStart();

    builder.Services.AddOptions<Mem0Options>()
        .Bind(builder.Configuration.GetSection(Mem0Options.SectionName))
        .ValidateDataAnnotations()
        .ValidateOnStart();

    builder.Services.AddOptions<MongoChatStoreOptions>()
        .Bind(builder.Configuration.GetSection(MongoChatStoreOptions.SectionName))
        .ValidateDataAnnotations()
        .ValidateOnStart();

    builder.Services.ConfigureChatClientServices();

    var mongoOptions = builder.Configuration
        .GetRequiredSection(MongoChatStoreOptions.SectionName)
        .Get<MongoChatStoreOptions>()
        ?? throw new InvalidOperationException("MongoChatStoreOptions missing");

    builder.Services.AddEnergusMongoDb(mongoOptions.DatabaseName);

    builder.Services.ConfigureServices();

    builder.Services.AddHttpContextAccessor();

    builder.Services.AddEnergusRestApi(options =>
        options
        .AuthenticationUseFactory()
        .CorsAllowAll()
        .UseBasePath("/api/assistant")
        .UseHealthChecks()
    );

    var app = builder.Build();

    app.UseEnergusRestApi();

    app.MapAGUI(
        "/orchestration-agent",
        app.Services
        .GetRequiredService<OrhestrationAgent>()
        .CreateAsync(CancellationToken.None)
        .GetAwaiter()
        .GetResult());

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
