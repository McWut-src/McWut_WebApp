using FamilyVault.Files.Contracts;
using FamilyVault.Files.Data;
using FamilyVault.Files.Data.Entities;
using FamilyVault.Files.Security;
using Microsoft.EntityFrameworkCore;

namespace FamilyVault.Files.Services;

public sealed record SavedStickerView(
    string Slug,
    Guid? FileId,
    string Label,
    bool IsCustom,
    DateTimeOffset SavedAt);

public sealed class StickerLibraryService(ApplicationDbContext db, TimeProvider time)
{
    public const int MaxSavedPerUser = 40;
    public const int InitialLegacySeedLimit = 12;

    public async Task EnsureLegacySeededAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var member = await db.FamilyMembers
            .FirstOrDefaultAsync(m => m.UserId == userId, cancellationToken)
            .ConfigureAwait(false);
        if (member is null || member.HasSeededSavedStickers)
        {
            return;
        }

        var ownedRows = await db.StoredFiles.AsNoTracking()
            .Where(f => f.OwnerUserId == userId
                        && f.IsChatOnly
                        && f.ContentType == DirectMessageRules.CustomStickerContentType
                        && f.DeletedAt == null
                        && f.Status == FileStatus.Ready)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        var latest = ownedRows
            .OrderByDescending(f => f.CreatedAt)
            .Take(InitialLegacySeedLimit)
            .ToList();

        if (latest.Count > 0)
        {
            var existingSlugs = await db.UserSavedStickers.AsNoTracking()
                .Where(s => s.UserId == userId)
                .Select(s => s.StickerSlug)
                .ToListAsync(cancellationToken)
                .ConfigureAwait(false);
            var existingSet = new HashSet<string>(existingSlugs, StringComparer.Ordinal);

            foreach (var file in latest)
            {
                var slug = "custom-" + file.Id.ToString("N");
                if (existingSet.Add(slug))
                {
                    db.UserSavedStickers.Add(new UserSavedStickerEntity
                    {
                        Id = Guid.NewGuid(),
                        UserId = userId,
                        StickerSlug = slug,
                        CustomFileId = file.Id,
                        SavedAt = file.CreatedAt
                    });
                }
            }
        }

        member.HasSeededSavedStickers = true;
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    public async Task<IReadOnlyList<SavedStickerView>> ListSavedAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        await EnsureLegacySeededAsync(userId, cancellationToken).ConfigureAwait(false);

        var savedRows = await db.UserSavedStickers.AsNoTracking()
            .Where(s => s.UserId == userId)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        if (savedRows.Count == 0)
        {
            return [];
        }

        var sorted = savedRows
            .OrderByDescending(s => s.SavedAt)
            .ToList();

        var fileIds = sorted
            .Where(s => s.CustomFileId.HasValue)
            .Select(s => s.CustomFileId!.Value)
            .Distinct()
            .ToList();

        Dictionary<Guid, StoredFileEntity> filesById = [];
        if (fileIds.Count > 0)
        {
            filesById = await db.StoredFiles.AsNoTracking()
                .Where(f => fileIds.Contains(f.Id)
                            && f.ContentType == DirectMessageRules.CustomStickerContentType
                            && f.DeletedAt == null
                            && f.Status == FileStatus.Ready)
                .ToDictionaryAsync(f => f.Id, cancellationToken)
                .ConfigureAwait(false);
        }

        var result = new List<SavedStickerView>(sorted.Count);
        foreach (var row in sorted)
        {
            if (row.CustomFileId is Guid fileId)
            {
                if (!filesById.TryGetValue(fileId, out var file))
                {
                    continue;
                }

                result.Add(new SavedStickerView(
                    row.StickerSlug,
                    file.Id,
                    Path.GetFileNameWithoutExtension(file.OriginalFileName),
                    IsCustom: true,
                    row.SavedAt));
            }
            else if (DirectMessageRules.AllowedStickers.Contains(row.StickerSlug))
            {
                result.Add(new SavedStickerView(
                    row.StickerSlug,
                    null,
                    row.StickerSlug,
                    IsCustom: false,
                    row.SavedAt));
            }
        }

        return result;
    }

    public async Task<SavedStickerView> SaveAsync(
        Guid userId,
        string? rawSlug,
        CancellationToken cancellationToken = default)
    {
        await EnsureLegacySeededAsync(userId, cancellationToken).ConfigureAwait(false);

        var slug = (rawSlug ?? "").Trim();
        Guid? customFileId = null;
        string label;
        bool isCustom;

        if (DirectMessageRules.TryParseCustomStickerId(slug, out var parsedId))
        {
            var file = await db.StoredFiles.AsNoTracking()
                .FirstOrDefaultAsync(
                    f => f.Id == parsedId
                         && f.IsChatOnly
                         && f.ContentType == DirectMessageRules.CustomStickerContentType
                         && f.DeletedAt == null
                         && f.Status == FileStatus.Ready,
                    cancellationToken)
                .ConfigureAwait(false)
                ?? throw new VaultNotFoundException();

            slug = "custom-" + file.Id.ToString("N");
            customFileId = file.Id;
            label = Path.GetFileNameWithoutExtension(file.OriginalFileName);
            isCustom = true;
        }
        else if (DirectMessageRules.AllowedStickers.Contains(slug))
        {
            label = slug;
            isCustom = false;
        }
        else
        {
            throw new DirectMessageValidationException("Unknown sticker.");
        }

        var now = time.GetUtcNow();
        var existing = await db.UserSavedStickers
            .FirstOrDefaultAsync(s => s.UserId == userId && s.StickerSlug == slug, cancellationToken)
            .ConfigureAwait(false);

        if (existing is not null)
        {
            existing.SavedAt = now;
            await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return new SavedStickerView(slug, customFileId, label, isCustom, now);
        }

        var count = await db.UserSavedStickers.AsNoTracking()
            .CountAsync(s => s.UserId == userId, cancellationToken)
            .ConfigureAwait(false);

        if (count >= MaxSavedPerUser)
        {
            throw new DirectMessageValidationException(
                $"Your Saved tray is full ({MaxSavedPerUser} max). Remove one first to save more.");
        }

        db.UserSavedStickers.Add(new UserSavedStickerEntity
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            StickerSlug = slug,
            CustomFileId = customFileId,
            SavedAt = now
        });

        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
        return new SavedStickerView(slug, customFileId, label, isCustom, now);
    }

    public async Task UnsaveAsync(
        Guid userId,
        string? rawSlug,
        CancellationToken cancellationToken = default)
    {
        var slug = (rawSlug ?? "").Trim();
        if (slug.Length == 0)
        {
            return;
        }

        var existing = await db.UserSavedStickers
            .FirstOrDefaultAsync(s => s.UserId == userId && s.StickerSlug == slug, cancellationToken)
            .ConfigureAwait(false);

        if (existing is null)
        {
            return;
        }

        db.UserSavedStickers.Remove(existing);
        await db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }
}
