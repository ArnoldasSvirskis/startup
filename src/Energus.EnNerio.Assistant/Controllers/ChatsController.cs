using Asp.Versioning;
using Energus.EnNerio.Assistant.Models;
using Energus.EnNerio.Assistant.Services.Abstractions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Swashbuckle.AspNetCore.Annotations;
using System.ComponentModel.DataAnnotations;
using System.Net.Mime;

namespace Energus.EnNerio.Assistant.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("v{version:apiVersion}/chats")]
[Produces(MediaTypeNames.Application.Json)]
//[Authorize]
public sealed class ChatsController(IChatHistoryService history) : ControllerBase
{
    [SwaggerOperation(
            Summary = "Returns a list of chats.",
            Tags = new[] { "Chats" }
        )]
    [HttpGet("list", Name = nameof(ListChats))]
    [ProducesResponseType(typeof(IReadOnlyList<ChatThreadResponse>), StatusCodes.Status200OK)]
    public async Task<ActionResult> ListChats(
        [FromQuery] string? userId,
        CancellationToken cancellationToken)
    {
        var response = await history.ListChatsAsync(userId, cancellationToken);
        return Ok(response);
    }

    [SwaggerOperation(
            Summary = "Returns the messages for a specific chat.",
            Tags = new[] { "Chats" }
        )]
    [HttpGet("{threadId}/messages", Name = nameof(GetMessages))]
    [ProducesResponseType(typeof(IReadOnlyList<ChatMessageResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult> GetMessages(
        [FromRoute, Required, MinLength(1)] string threadId,
        [FromQuery] string? userId,
        CancellationToken cancellationToken)
    {
        var response = await history.GetMessagesAsync(threadId, userId, cancellationToken);
        return Ok(response);
    }
}
