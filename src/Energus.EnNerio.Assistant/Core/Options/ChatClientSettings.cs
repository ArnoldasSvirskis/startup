using System.ComponentModel.DataAnnotations;

namespace Energus.EnNerio.Assistant.Core.Options;

public class ChatClientSettings
{
    [Required(AllowEmptyStrings = false)]
    public string Provider { get; init; }

    [Required(AllowEmptyStrings = false)]
    public string Model { get; init; }

    [Required(AllowEmptyStrings = false)]
    public string ApiKey { get; init; }
}
