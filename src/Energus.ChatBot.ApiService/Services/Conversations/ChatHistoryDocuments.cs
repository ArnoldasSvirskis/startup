using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Energus.ChatBot.ApiService.Services.Conversations;

internal sealed class ChatThreadDocument
{
    [BsonId]
    public ObjectId Id { get; set; }

    [BsonElement("threadId")]
    public string ThreadId { get; set; } = string.Empty;

    [BsonElement("userId")]
    public string? UserId { get; set; }

    [BsonElement("title")]
    public string? Title { get; set; }

    [BsonElement("createdAt")]
    public DateTime CreatedAt { get; set; }

    [BsonElement("updatedAt")]
    public DateTime UpdatedAt { get; set; }

    [BsonElement("lastMessagePreview")]
    public string? LastMessagePreview { get; set; }
}

internal sealed class ChatMessageDocument
{
    [BsonId]
    public ObjectId Id { get; set; }

    [BsonElement("threadId")]
    public string ThreadId { get; set; } = string.Empty;

    [BsonElement("userId")]
    public string? UserId { get; set; }

    [BsonElement("timestamp")]
    public DateTime Timestamp { get; set; }

    [BsonElement("serializedMessage")]
    public string SerializedMessage { get; set; } = string.Empty;

    [BsonElement("role")]
    public string? Role { get; set; }

    [BsonElement("content")]
    public string? Content { get; set; }
}
