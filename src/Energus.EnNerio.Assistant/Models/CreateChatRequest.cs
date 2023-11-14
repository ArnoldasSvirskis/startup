namespace Energus.EnNerio.Assistant.Models;

public sealed record CreateChatRequest(
        string? UserId,
        string? Username,
        string? CustomerId,
        string? Title);