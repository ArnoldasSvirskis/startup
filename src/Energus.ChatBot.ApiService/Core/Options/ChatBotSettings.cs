using Energus.ChatBot.ApiService.Services.Agents;
using System.ComponentModel.DataAnnotations;

namespace Energus.ChatBot.ApiService.Core.Options;

public sealed class ChatBotSettings
{
    public const string SectionName = "ChatBot";

    [Required]
    public List<ChatClientSettings> ChatClients { get; init; } = [];

    [Required(AllowEmptyStrings = false)]
    public string AnalyticsMcpEndpoint { get; init; }
}
