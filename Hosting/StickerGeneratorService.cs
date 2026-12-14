using System.Text;
using FamilyVault.Files.Contracts;
using FamilyVault.Files.Data;
using FamilyVault.Files.Security;
using FamilyVault.Files.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace McWutWebApp.Hosting;

public sealed record StickerThemeView(
    string Id,
    string Label,
    string Icon,
    string Accent,
    int MaxWords,
    int MaxChars);
public sealed record StickerTrayResponse(IReadOnlyList<SavedStickerView> Saved, int MaxSaved);
public sealed record StickerPreviewView(
    string DraftId,
    string Svg,
    string Prompt,
    string ThemeId,
    string ThemeLabel,
    string Label);
public sealed record CommitStickerResult(Guid Id, string Slug, string Label, bool Saved, string? Notice);

public sealed class StickerGeneratorService(
    ApplicationDbContext db,
    IObjectStore store,
    IUploadSessionService uploads,
    StickerLibraryService library,
    AdminStickerKeyService adminKeyService,
    GoogleGeminiClient geminiClient,
    OpenRouterClient openRouter,
    IMemoryCache cache)
{
    private const string FreeModelsCacheKey = "openrouter-sticker-free-models";
    private const string DraftCachePrefix = "sticker-draft:";

    private sealed record CachedStickerDraft(
        Guid OwnerUserId,
        string CleanSvg,
        string Prompt,
        string ThemeId,
        string ThemeLabel,
        string Label);

    public IReadOnlyList<StickerThemeView> GetThemes() =>
        StickerGeneratorRules.Themes
            .Select(t => new StickerThemeView(
                t.Id,
                t.Label,
                t.Icon,
                t.Accent,
                StickerGeneratorRules.MaxWordsForTheme(t),
                StickerGeneratorRules.MaxCharsForTheme(t)))
            .ToList();

    public async Task<StickerTrayResponse> ListTrayAsync(Guid userId, CancellationToken cancellationToken) =>
        new(
            await library.ListSavedAsync(userId, cancellationToken),
            StickerLibraryService.MaxSavedPerUser);

    public async Task<StickerPreviewView> GeneratePreviewAsync(
        Guid userId,
        string? themeId,
        string? prompt,
        CancellationToken cancellationToken)
    {
        var theme = StickerGeneratorRules.NormalizeChatTheme(themeId);
        var cleanPrompt = StickerGeneratorRules.NormalizePrompt(prompt, theme);
        var (apiKey, provider) = await adminKeyService.RequireKeyAsync(cancellationToken);

        string cleanSvg;
        try
        {
            try
            {
                cleanSvg = await GenerateSanitizedSvgAsync(apiKey, provider, theme, cleanPrompt, isRetry: false, cancellationToken);
            }
            catch (DirectMessageValidationException)
            {
                cleanSvg = await GenerateSanitizedSvgAsync(apiKey, provider, theme, cleanPrompt, isRetry: true, cancellationToken);
            }
        }
        catch (GoogleGeminiRejectedException ex)
        {
            throw new DirectMessageValidationException(ex.Message);
        }
        catch (OpenRouterRejectedException ex)
        {
            throw new DirectMessageValidationException(ex.Message);
        }

        var label = $"{cleanPrompt} · {theme.Label}";
        var draftId = Guid.NewGuid().ToString("N");
        var draft = new CachedStickerDraft(userId, cleanSvg, cleanPrompt, theme.Id, theme.Label, label);
        cache.Set(DraftCachePrefix + draftId, draft, TimeSpan.FromMinutes(15));

        return new StickerPreviewView(draftId, cleanSvg, cleanPrompt, theme.Id, theme.Label, label);
    }

    public async Task<CommitStickerResult> CommitDraftAsync(
        Guid userId,
        string? draftId,
        bool saveToTray,
        CancellationToken cancellationToken)
    {
        var cleanDraftId = (draftId ?? "").Trim();
        var cacheKey = DraftCachePrefix + cleanDraftId;
        if (string.IsNullOrEmpty(cleanDraftId)
            || !cache.TryGetValue(cacheKey, out CachedStickerDraft? draft)
            || draft is null
            || draft.OwnerUserId != userId)
        {
            throw new DirectMessageValidationException("That sticker preview expired. Tap Retry to draw a fresh one.");
        }

        var fileName = $"{draft.Label}.svg";
        var bytes = Encoding.UTF8.GetBytes(draft.CleanSvg);

        var session = await uploads.BeginAsync(
            new BeginUploadRequest(
                userId,
                fileName,
                DirectMessageRules.CustomStickerContentType,
                bytes.Length,
                null,
                Retention.Forever(),
                null,
                IsChatOnly: true),
            cancellationToken);

        await using (var stream = new MemoryStream(bytes))
        {
            await uploads.PutAsync(session.SessionId, userId, stream, cancellationToken);
        }

        var stored = await uploads.CompleteAsync(session.SessionId, userId, cancellationToken);
        cache.Remove(cacheKey);

        var slug = "custom-" + stored.Id.ToString("N");
        var saved = false;
        string? notice = null;

        if (saveToTray)
        {
            try
            {
                await library.SaveAsync(userId, slug, cancellationToken);
                saved = true;
            }
            catch (DirectMessageValidationException ex)
            {
                notice = $"Sent! {ex.Message}";
            }
        }

        return new CommitStickerResult(stored.Id, slug, draft.Label, saved, notice);
    }

    public Task<SavedStickerView> SaveAsync(Guid userId, string? slug, CancellationToken cancellationToken) =>
        library.SaveAsync(userId, slug, cancellationToken);

    public Task UnsaveAsync(Guid userId, string? slug, CancellationToken cancellationToken) =>
        library.UnsaveAsync(userId, slug, cancellationToken);

    public async Task<Stream> OpenSvgAsync(Guid stickerId, CancellationToken cancellationToken)
    {
        var row = await db.StoredFiles.AsNoTracking()
            .FirstOrDefaultAsync(
                f => f.Id == stickerId
                     && f.IsChatOnly
                     && f.ContentType == DirectMessageRules.CustomStickerContentType
                     && f.DeletedAt == null
                     && f.Status == FileStatus.Ready,
                cancellationToken)
            ?? throw new VaultNotFoundException();

        return await store.OpenReadAsync(row.StorageKey, range: null, cancellationToken);
    }

    private async Task<string> GenerateSanitizedSvgAsync(
        string apiKey,
        string provider,
        StickerThemePreset theme,
        string cleanPrompt,
        bool isRetry,
        CancellationToken cancellationToken)
    {
        var messages = StickerGeneratorRules.BuildMessages(theme, cleanPrompt, isRetry);

        if (string.Equals(provider, "Google Gemini", StringComparison.OrdinalIgnoreCase))
        {
            var raw = await geminiClient.GenerateStickerSvgAsync(apiKey, messages, cancellationToken);
            return StickerGeneratorRules.SanitizeSvg(raw);
        }

        var candidates = await GetCandidateFreeModelsAsync(apiKey, cancellationToken);
        if (candidates.Count == 0)
        {
            throw new DirectMessageValidationException("No free AI models are currently available on OpenRouter.");
        }

        Exception? lastError = null;
        foreach (var candidate in candidates.Take(3))
        {
            try
            {
                var sb = new StringBuilder();
                await foreach (var delta in openRouter.StreamAsync(apiKey, candidate.Id, messages, cancellationToken))
                {
                    sb.Append(delta);
                }

                return StickerGeneratorRules.SanitizeSvg(sb.ToString());
            }
            catch (Exception ex) when (ex is OpenRouterRejectedException or DirectMessageValidationException)
            {
                lastError = ex;
            }
        }

        if (lastError is not null)
        {
            throw lastError;
        }

        throw new DirectMessageValidationException("Could not generate the sticker right now. Try again in a moment.");
    }

    private async Task<IReadOnlyList<OpenRouterListedModel>> GetCandidateFreeModelsAsync(
        string apiKey,
        CancellationToken cancellationToken)
    {
        if (cache.TryGetValue(FreeModelsCacheKey, out IReadOnlyList<OpenRouterListedModel>? cached)
            && cached is { Count: > 0 })
        {
            return cached;
        }

        var models = await openRouter.ListFreeAsync(apiKey, cancellationToken);
        var ranked = models
            .OrderByDescending(ScoreModelForSvg)
            .ThenByDescending(m => m.ContextLength ?? 0)
            .ToList();

        if (ranked.Count > 0)
        {
            cache.Set(FreeModelsCacheKey, (IReadOnlyList<OpenRouterListedModel>)ranked, TimeSpan.FromMinutes(15));
        }

        return ranked;
    }

    private static int ScoreModelForSvg(OpenRouterListedModel model)
    {
        var id = model.Id.ToLowerInvariant();
        if (id.Contains("gemini-2.5") || id.Contains("gemini-2.0")) return 100;
        if (id.Contains("qwen") && (id.Contains("coder") || id.Contains("72b") || id.Contains("32b") || id.Contains("2.5") || id.Contains("3"))) return 95;
        if (id.Contains("deepseek") && (id.Contains("chat") || id.Contains("v3") || id.Contains("r1"))) return 90;
        if (id.Contains("claude")) return 90;
        if (id.Contains("gpt-4") || id.Contains("o3") || id.Contains("o4")) return 88;
        if (id.Contains("llama-3.3") || id.Contains("llama-3.1-70b")) return 85;
        if (id.Contains("mistral") || id.Contains("codestral")) return 80;
        if (id.Contains("gemma-3") || id.Contains("gemma-2-27b")) return 75;
        return 50;
    }
}
