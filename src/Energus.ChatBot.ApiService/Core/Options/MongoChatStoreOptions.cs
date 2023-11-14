namespace Energus.ChatBot.ApiService.Core.Options;

public sealed class MongoChatStoreOptions
{
    public const string SectionName = "MongoChatStore";

    public string DatabaseName { get; set; } = "energus_chatbot";

    public string ThreadCollectionName { get; set; } = "agent_threads";

    public string MessageCollectionName { get; set; } = "chatHistory";
}
