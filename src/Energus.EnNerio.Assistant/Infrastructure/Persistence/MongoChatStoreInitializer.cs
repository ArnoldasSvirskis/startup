using Energus.EnNerio.Assistant.Core.Options;
using Energus.EnNerio.Assistant.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace Energus.EnNerio.Assistant.Infrastructure.Persistence;

public sealed class MongoChatStoreInitializer : IHostedService
{
    private readonly IMongoCollection<ChatThreadDocument> _threadCollection;
    private readonly IMongoCollection<ChatMessageDocument> _messageCollection;

    public MongoChatStoreInitializer(IMongoDatabase database, IOptions<MongoChatStoreOptions> options)
    {
        var storeOptions = options.Value;
        _threadCollection = database.GetCollection<ChatThreadDocument>(storeOptions.ThreadCollectionName);
        _messageCollection = database.GetCollection<ChatMessageDocument>(storeOptions.MessageCollectionName);
    }

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        var threadIndexes = new[]
        {
            new CreateIndexModel<ChatThreadDocument>(
                Builders<ChatThreadDocument>.IndexKeys.Ascending(x => x.UserId).Descending(x => x.UpdatedAt)),
            new CreateIndexModel<ChatThreadDocument>(
                Builders<ChatThreadDocument>.IndexKeys.Ascending(x => x.ThreadId),
                new CreateIndexOptions { Unique = true })
        };
        await _threadCollection.Indexes.CreateManyAsync(threadIndexes, cancellationToken: cancellationToken);

        var messageIndex = new CreateIndexModel<ChatMessageDocument>(
            Builders<ChatMessageDocument>.IndexKeys.Ascending(x => x.ThreadId).Ascending(x => x.Timestamp));
        await _messageCollection.Indexes.CreateOneAsync(messageIndex, cancellationToken: cancellationToken);
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
