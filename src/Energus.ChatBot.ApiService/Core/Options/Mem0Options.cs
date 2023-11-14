using System.ComponentModel.DataAnnotations;

namespace Energus.ChatBot.ApiService.Core.Options;

public sealed class Mem0Options
{
    public const string SectionName = "Mem0";

    [Required(AllowEmptyStrings = false)]
    public string ApiKey { get; init; }

    public string BaseUrl { get; init; } = "https://api.mem0.ai";

    /// <summary>
    /// Optional: associate memories with a specific agent id in mem0.
    /// </summary>
    public string? AgentId { get; init; }

    /// <summary>
    /// Optional: logical application id for grouping runs.
    /// </summary>
    public string? AppId { get; init; }

    /// <summary>
    /// Optional: organization/project ids if your workspace requires them.
    /// </summary>
    public string? OrgId { get; init; }

    public string? ProjectId { get; init; }

    /// <summary>
    /// API version to target for adds (defaults to v2 as shown in mem0 docs).
    /// </summary>
    public string Version { get; init; } = "v2";
}
