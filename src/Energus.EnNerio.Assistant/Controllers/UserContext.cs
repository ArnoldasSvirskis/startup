using Energus.Core.Services.Abstractions;

namespace Energus.EnNerio.Assistant.Controllers;

public sealed class UserContext : IUserContext
{
    public Guid? CurrentUserId => throw new NotImplementedException();

    public IReadOnlyDictionary<string, IReadOnlyList<string>> UserClaims => throw new NotImplementedException();

    public IReadOnlyDictionary<string, IReadOnlyList<string>> RoleClaims => throw new NotImplementedException();

    public string Role => throw new NotImplementedException();

    public string? ExternalUserId => throw new NotImplementedException();

    public Task SetSystemUser()
    {
        throw new NotImplementedException();
    }

    public Task SetUser(string apiKey)
    {
        throw new NotImplementedException();
    }

    public Task SetUserContextManual(Guid userId, string role, string? externalUserId = null, IReadOnlyDictionary<string, IReadOnlyList<string>>? userClaims = null, IReadOnlyDictionary<string, IReadOnlyList<string>>? roleClaims = null)
    {
        throw new NotImplementedException();
    }

    public Task SetUserFromJwt(string token)
    {
        throw new NotImplementedException();
    }

    public Task SetUserGuid(string userGuid)
    {
        throw new NotImplementedException();
    }
}
