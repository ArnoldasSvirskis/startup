using System.Text.Json;
using Microsoft.Agents.AI;
using Microsoft.Extensions.AI;

namespace Energus.ChatBot.ApiService.Services.Conversations;

public sealed class MongoChatMessageStore : ChatMessageStore
{
    private readonly MongoChatHistoryRepository _repository;
    private readonly JsonSerializerOptions _serializerOptions;

    public MongoChatMessageStore(
        MongoChatHistoryRepository repository,
        JsonElement serializedState,
        JsonSerializerOptions? jsonSerializerOptions = null)
        : this(repository, DeserializeState(serializedState, jsonSerializerOptions), jsonSerializerOptions)
    {
    }

    public MongoChatMessageStore(
        MongoChatHistoryRepository repository,
        StoreState? state = null,
        JsonSerializerOptions? jsonSerializerOptions = null)
    {
        _repository = repository;
        _serializerOptions = jsonSerializerOptions ?? new JsonSerializerOptions(JsonSerializerDefaults.Web);
        State = state ?? new StoreState();
    }

    public StoreState State { get; }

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

        await _repository.AddMessagesAsync(State.ThreadId!, State.UserId, batch, cancellationToken);
    }

    public override async Task<IEnumerable<ChatMessage>> GetMessagesAsync(CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(State.ThreadId))
        {
            return Array.Empty<ChatMessage>();
        }

        return await _repository.GetChatMessagesAsync(State.ThreadId, State.UserId, cancellationToken);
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
