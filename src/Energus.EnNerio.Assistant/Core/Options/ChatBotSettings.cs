using Energus.EnNerio.Assistant.Services.Agents;
using System.ComponentModel.DataAnnotations;

namespace Energus.EnNerio.Assistant.Core.Options;

public sealed class ChatBotSettings
{
    public const string SectionName = "ChatBot";

    [Required]
    public List<ChatClientSettings> ChatClients { get; init; } = [];

    [Required(AllowEmptyStrings = false)]
    public string AnalyticsMcpEndpoint { get; init; }
}
