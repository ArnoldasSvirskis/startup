using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Energus.ChatBot.ApiService.Core.Clients.Abstractions;
using Energus.ChatBot.ApiService.Core.Options;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Options;

namespace Energus.ChatBot.ApiService.Core.Clients;

public sealed class Mem0Client : IMem0Client
{
    private readonly HttpClient _httpClient;
    private readonly Mem0Options _options;
    private readonly ILogger<Mem0Client> _logger;
    private readonly JsonSerializerOptions _serializerOptions = new(JsonSerializerDefaults.Web);

    public Mem0Client(HttpClient httpClient, IOptions<Mem0Options> options, ILogger<Mem0Client> logger)
    {
        _httpClient = httpClient;
        _options = options.Value;
        _logger = logger;

        _httpClient.BaseAddress ??= new Uri(_options.BaseUrl);
        _httpClient.DefaultRequestHeaders.Clear();
        _httpClient.DefaultRequestHeaders.Add("Authorization", $"Token {_options.ApiKey}");
        _httpClient.DefaultRequestHeaders.Add("Accept", "application/json");
    }

    public async Task AddMemoriesAsync(string userId, string threadId, IEnumerable<ChatMessage> messages, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            _logger.LogWarning("mem0 add skipped: ApiKey not configured");
            return;
        }

        var payload = new AddMemoriesRequest
        {
            Messages = messages.Select(m => new Mem0Message
            {
                Role = m.Role.ToString().ToLowerInvariant(),
                Content = m.Text ?? string.Empty
            }).ToList(),
            AgentId = string.IsNullOrWhiteSpace(_options.AgentId) ? null : _options.AgentId,
            UserId = userId,
            AppId = string.IsNullOrWhiteSpace(_options.AppId) ? null : _options.AppId,
            OrgId = string.IsNullOrWhiteSpace(_options.OrgId) ? null : _options.OrgId,
            ProjectId = string.IsNullOrWhiteSpace(_options.ProjectId) ? null : _options.ProjectId,
            Version = _options.Version
        };

        try
        {
            using var response = await _httpClient.PostAsJsonAsync("/v1/memories/", payload, _serializerOptions, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                var body = await SafeReadAsync(response.Content, cancellationToken);
                _logger.LogWarning("mem0 add memories failed with status {StatusCode}. Body: {Body}", response.StatusCode, body);
            }
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "mem0 add memories failed");
        }
    }

    public async Task<IReadOnlyList<ChatMessage>> GetMemoriesAsync(string userId, string threadId, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            _logger.LogWarning("mem0 get skipped: ApiKey not configured");
            return Array.Empty<ChatMessage>();
        }

        var andFilters = new List<Dictionary<string, object?>>();
        andFilters.Add(new() { ["user_id"] = userId });
        if (!string.IsNullOrWhiteSpace(_options.AgentId))
        {
            andFilters.Add(new() { ["agent_id"] = _options.AgentId });
        }

        var request = new GetMemoriesRequest
        {
            Filters = new Dictionary<string, object?> { ["AND"] = andFilters },
            OutputFormat = "v1.1"
        };

        try
        {
            using var response = await _httpClient.PostAsJsonAsync("/v2/memories/", request, _serializerOptions, cancellationToken);
            if (!response.IsSuccessStatusCode)
            {
                var body = await SafeReadAsync(response.Content, cancellationToken);
                _logger.LogWarning("mem0 get memories failed with status {StatusCode}. Body: {Body}", response.StatusCode, body);
                return Array.Empty<ChatMessage>();
            }

            var result = await response.Content.ReadFromJsonAsync<GetMemoriesResponse>(_serializerOptions, cancellationToken);
            if (result?.Data is null)
            {
                return Array.Empty<ChatMessage>();
            }

            // Map retrieved memory text back into assistant messages so it can be surfaced as context.
            return result.Data
                .Select(memory => new ChatMessage(ChatRole.Assistant, memory.Memory))
                .ToArray();
        }
        catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogWarning(ex, "mem0 get memories failed");
            return Array.Empty<ChatMessage>();
        }
    }

    private sealed class AddMemoriesRequest
    {
        [JsonPropertyName("messages")]
        public List<Mem0Message> Messages { get; set; } = new();

        [JsonPropertyName("agent_id")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? AgentId { get; set; }

        [JsonPropertyName("user_id")]
        public string? UserId { get; set; }

        [JsonPropertyName("app_id")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? AppId { get; set; }

        [JsonPropertyName("run_id")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? RunId { get; set; }

        [JsonPropertyName("org_id")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? OrgId { get; set; }

        [JsonPropertyName("project_id")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? ProjectId { get; set; }

        [JsonPropertyName("version")]
        public string? Version { get; set; }

        [JsonPropertyName("metadata")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public Dictionary<string, object?>? Metadata { get; set; }
    }

    private sealed class Mem0Message
    {
        [JsonPropertyName("role")]
        public string Role { get; set; } = "user";

        [JsonPropertyName("content")]
        public string Content { get; set; } = string.Empty;
    }

    private sealed class GetMemoriesRequest
    {
        [JsonPropertyName("filters")]
        public Dictionary<string, object?> Filters { get; set; } = new();

        [JsonPropertyName("limit")]
        public int Limit { get; set; } = 50;

        [JsonPropertyName("output_format")]
        public string? OutputFormat { get; set; }
    }

    private sealed class GetMemoriesResponse
    {
        [JsonPropertyName("data")]
        public List<Mem0Memory>? Data { get; set; }
    }

    private sealed class Mem0Memory
    {
        [JsonPropertyName("memory")]
        public string Memory { get; set; } = string.Empty;
    }

    private static async Task<string> SafeReadAsync(HttpContent content, CancellationToken cancellationToken)
    {
        try
        {
            return await content.ReadAsStringAsync(cancellationToken);
        }
        catch
        {
            return "<unreadable>";
        }
    }
}
