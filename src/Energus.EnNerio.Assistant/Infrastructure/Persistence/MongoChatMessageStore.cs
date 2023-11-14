using System.Text.Json;
using Energus.EnNerio.Assistant.Infrastructure.Persistence.Abstractions;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;

namespace Energus.EnNerio.Assistant.Infrastructure.Persistence;

public sealed class MongoChatMessageStore(
    IMongoChatHistoryRepository repository,
    MongoChatMessageStore.StoreState? state = null,
    JsonSerializerOptions? jsonSerializerOptions = null) : ChatMessageStore
{
    private readonly JsonSerializerOptions _serializerOptions = jsonSerializerOptions ?? new JsonSerializerOptions(JsonSerializerDefaults.Web);

    public MongoChatMessageStore(
        IMongoChatHistoryRepository repository,
        JsonElement serializedState,
        JsonSerializerOptions? jsonSerializerOptions = null)
        : this(repository, DeserializeState(serializedState, jsonSerializerOptions), jsonSerializerOptions)
    {
    }

    public StoreState State { get; } = state ?? new StoreState();

    public override async Task AddMessagesAsync(IEnumerable<ChatMessage> messages, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(State.ThreadId))
        {
            State.ThreadId = Guid.NewGuid().ToString("N");
        }

        var batch = messages as IReadOnlyList<ChatMessage> ?? messages.ToList();
        if (batch.Count == 0)
        {
            return;
        }

        await repository.AddMessagesAsync(State.ThreadId!, State.UserId, batch, cancellationToken);
    }

    public override async Task<IEnumerable<ChatMessage>> GetMessagesAsync(CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(State.ThreadId))
        {
            return [];
        }

        return await repository.GetChatMessagesAsync(State.ThreadId, State.UserId, cancellationToken);
    }

    public override JsonElement Serialize(JsonSerializerOptions? jsonSerializerOptions = null)
    {
        var serializerOptions = jsonSerializerOptions ?? _serializerOptions;
        if (string.IsNullOrWhiteSpace(State.ThreadId))
        {
            return JsonSerializer.SerializeToElement(State, serializerOptions);
        }

        return JsonSerializer.SerializeToElement(State.ThreadId, serializerOptions);
    }

    public sealed class StoreState
    {
        public string? ThreadId { get; set; }
        public string? UserId { get; set; }
    }

    private static StoreState DeserializeState(JsonElement serializedState, JsonSerializerOptions? jsonSerializerOptions)
    {
        if (serializedState.ValueKind == JsonValueKind.String)
        {
            return new StoreState { ThreadId = serializedState.GetString() };
        }

        if (serializedState.ValueKind == JsonValueKind.Object)
        {
            var state = serializedState.Deserialize<StoreState>(jsonSerializerOptions) ?? new StoreState();
            if (string.IsNullOrWhiteSpace(state.ThreadId)
                && serializedState.TryGetProperty("threadDbKey", out var threadDbKey)
                && threadDbKey.ValueKind == JsonValueKind.String)
            {
                state.ThreadId = threadDbKey.GetString();
            }

            return state;
        }

        return new StoreState();
    }
}