namespace FamilyVault.Files.Data.Entities;

public sealed class UserSavedStickerEntity
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string StickerSlug { get; set; } = "";
    public Guid? CustomFileId { get; set; }
    public DateTimeOffset SavedAt { get; set; }
}
