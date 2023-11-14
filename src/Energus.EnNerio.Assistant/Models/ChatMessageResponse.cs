namespace Energus.EnNerio.Assistant.Models;

public sealed record ChatMessageResponse(
        string Role,
        string Content);