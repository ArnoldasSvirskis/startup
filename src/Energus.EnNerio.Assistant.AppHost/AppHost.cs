var builder = DistributedApplication.CreateBuilder(args);

var apiService = builder.AddProject<Projects.Energus_ChatBot_ApiService>("apiservice")
    .WithHttpHealthCheck("/health");

builder.AddNpmApp("frontend", "../Energus.EnNerio.Assistant.React", "dev")
    .WithReference(apiService)
    .WithHttpEndpoint(env: "PORT")
    .WithExternalHttpEndpoints();

builder.Build().Run();
