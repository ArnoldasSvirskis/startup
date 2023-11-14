namespace Energus.EnNerio.Assistant.Models;

public sealed record ChatThreadResponse(
    string ThreadId,
    string Title,
    DateTime UpdatedAt,
    string? LastMessagePreview);