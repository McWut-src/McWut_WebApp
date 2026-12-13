namespace FamilyVault.Files.Security;

public sealed class GameScoreValidationException(string message) : Exception(message);

public sealed record GameCatalogEntry(
    string Key,
    string Title,
    string Subtitle,
    string EngineLabel,
    bool IsAvailable);

public static class GameScoreRules
{
    public const string Stack3dKey = "stack-3d";
    public const string MiniCrosswordKey = "mini-crossword";
    public const string MinesweeperKey = "minesweeper";
    public const string NeonSlopeKey = "neon-slope";
    public const string Merge2048Key = "merge-2048";
    public const string WackyWheelsKey = "wacky-wheels";
    public const string BrickBreakerKey = "brick-breaker";
    public const string HextrisKey = "hextris";
    public const string MemeMergeKey = "meme-merge";
    public const string GodzillaRampageKey = "godzilla-rampage";
    public const string SubwaySurferKey = "subway-surfer";
    public const string NovaRoyaleKey = "nova-royale";
    public const string ChimneyDropKey = "chimney-drop";

    public const int MaxScore = 1_000_000;
    public const int MaxCombo = 100_000;

    public static IReadOnlyList<GameCatalogEntry> Catalog { get; } =
    [
        new(Stack3dKey, "Stack 3D", "Precision timing tower builder. Slice overhangs and chain perfect combos.", "Three.js 3D", true),
        new(MiniCrosswordKey, "Mini Crossword", "32 handcrafted 5×5 & 7×7 crosswords across Cozy, Winter Holiday, Culture, and Sunday Midi packs.", "Crossword Grid", true),
        new(MinesweeperKey, "Minesweeper", "Neon minefield with wave-reveal cascades, touch flagging, and explosive particle chains.", "Canvas 2D", true),
        new(NeonSlopeKey, "Neon Slope", "High-speed endless 3D tunnel runner.", "Three.js 3D", true),
        new(Merge2048Key, "2048 Neon", "Smooth sliding neon tiles with reactive shockwave merges to 2048 and beyond.", "Neon Grid", true),
        new(WackyWheelsKey, "Wacky Wheels", "6-stage Stunt Cup obstacle course, level editor, and slapstick ragdoll physics.", "Canvas 2D / Physics", true),
        new(BrickBreakerKey, "Cyber Breakout", "10-stage arcade paddle physics with multiball, lasers, and TNT brick chains.", "Canvas 2D", true),
        new(HextrisKey, "Hextris Neon", "Hexagonal match-3 puzzle. Rotate the hexagon, catch incoming bars, and chain combos.", "Canvas 2D", true),
        new(MemeMergeKey, "Meme Merge", "Drop and merge classic memes with juicy physics to summon The Rock.", "Canvas 2D / Physics", true),
        new(GodzillaRampageKey, "Godzilla Rampage", "Rampage a voxel pixel-art city, dodge army choppers & tanks, and rescue Baby Bronny!", "Three.js Voxel", true),
        new(SubwaySurferKey, "Subway Surfer", "Dash across 3 subway tracks, vault moving trains, ride hoverboards, and stack coin streaks!", "Three.js 3D", true),
        new(NovaRoyaleKey, "Nova Royale", "Top-down tactical battle royale with squad expeditions, mutations, and 5 weapons.", "Canvas 2D / WebGL", true),
        new(ChimneyDropKey, "Chimney Drop", "Time gift drops from Santa's sleigh into snowy village chimneys against shifting winds.", "Canvas 2D", true)
    ];

    public static string NormalizeGameKey(string? gameKey)
    {
        var key = (gameKey ?? "").Trim().ToLowerInvariant();
        foreach (var entry in Catalog)
        {
            if (entry.Key == key)
            {
                if (!entry.IsAvailable)
                {
                    throw new GameScoreValidationException("That game is not available yet.");
                }

                return entry.Key;
            }
        }

        throw new GameScoreValidationException("Choose a valid game.");
    }

    public static (int Score, int Combo) ValidateScore(int score, int maxCombo)
    {
        if (score < 0 || score > MaxScore)
        {
            throw new GameScoreValidationException($"Score must be between 0 and {MaxScore}.");
        }

        if (maxCombo < 0 || maxCombo > MaxCombo)
        {
            throw new GameScoreValidationException($"Combo must be between 0 and {MaxCombo}.");
        }

        var clampedCombo = Math.Min(maxCombo, score);
        return (score, clampedCombo);
    }
}
