using System.ComponentModel.DataAnnotations;
using Energus.ChatBot.ApiService.Services.Conversations;
using Microsoft.AspNetCore.Mvc;

namespace Energus.ChatBot.ApiService.Controllers;

[ApiController]
[Route("api/chats")]
public sealed class ChatsController : ControllerBase
{
    private readonly MongoChatHistoryRepository _history;

    public ChatsController(MongoChatHistoryRepository history)
    {
        _history = history;
    }

    public sealed record CreateChatRequest(
        string? UserId,
        string? Username,
        string? CustomerId,
        string? Title);

    public sealed record CreateChatResponse(string ThreadId);

    public sealed record ChatThreadResponse(
        string ThreadId,
        string Title,
        DateTime UpdatedAt,
        string? LastMessagePreview);

    public sealed record ChatMessageResponse(
        string Role,
        string Content);

    [HttpGet]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<ChatThreadResponse>>> ListChats(
        [FromQuery] string? userId,
        [FromQuery] string? username,
        [FromQuery] string? customerId,
        CancellationToken cancellationToken)
    {
        _ = customerId;

        var resolvedUserId = ResolveUserId(userId, username);
        if (string.IsNullOrWhiteSpace(resolvedUserId))
        {
            return Ok(Array.Empty<ChatThreadResponse>());
        }

        var threads = await _history.ListThreadsAsync(resolvedUserId, cancellationToken);

        var response = threads
            .Select(t => new ChatThreadResponse(t.ThreadId, t.Title, t.UpdatedAt, t.LastMessagePreview))
            .ToList();

        return Ok(response);
    }

    [HttpGet("{threadId}/messages")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<IReadOnlyList<ChatMessageResponse>>> GetMessages(
        [FromRoute, Required, MinLength(1)] string threadId,
        [FromQuery] string? userId,
        [FromQuery] string? username,
        [FromQuery] string? customerId,
        CancellationToken cancellationToken)
    {
        _ = customerId;

        var resolvedUserId = ResolveUserId(userId, username);
        if (string.IsNullOrWhiteSpace(resolvedUserId))
        {
            return Ok(Array.Empty<ChatMessageResponse>());
        }

        var messages = await _history.GetMessageSummariesAsync(threadId, resolvedUserId, cancellationToken);

        var response = messages
            .Select(m => new ChatMessageResponse(m.Role, m.Content))
            .ToList();

        return Ok(response);
    }

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<ActionResult<CreateChatResponse>> CreateChat(
        [FromBody] CreateChatRequest? request,
        CancellationToken cancellationToken)
    {
        var resolvedUserId = ResolveUserId(request?.UserId, request?.Username);
        if (string.IsNullOrWhiteSpace(resolvedUserId))
        {
            return BadRequest("User id is required to create a chat.");
        }

        var threadId = await _history.CreateThreadAsync(resolvedUserId, request?.Title, cancellationToken);
        return Ok(new CreateChatResponse(threadId));
    }

    private string? ResolveUserId(string? userId, string? username)
    {
        if (Request.Headers.TryGetValue("X-User-Id", out var headerValue)
            && !string.IsNullOrWhiteSpace(headerValue))
        {
            return headerValue.ToString();
        }

        if (!string.IsNullOrWhiteSpace(userId))
        {
            return userId;
        }

        if (!string.IsNullOrWhiteSpace(username))
        {
            return username;
        }

        return null;
    }

}
