using Microsoft.AspNetCore.Mvc.RazorPages;

namespace McWutWebApp.Pages.Games;

public sealed record HubGameViewModel(
    string Key,
    string Title,
    string AccentColor,
    string ShortTag,
    string Description,
    bool IsAvailable,
    bool IsNew = false,
    string? BadgeLabel = null);

public class IndexModel : PageModel
{
    public IReadOnlyList<HubGameViewModel> Games { get; private set; } = [];

    public void OnGet()
    {
        Response.Headers.CacheControl = "no-store";
        Games =
        [
            new("stack-3d", "Stack 3D", "#38bdf8", "3D Tower", "Time your drops, unlock Aurora sky stages, and build the highest neon tower.", true),
            new("mini-crossword", "Mini Crossword", "#f43f5e", "32 Puzzles", "32 handcrafted 5×5 & 7×7 crosswords including Holiday & Sunday Midi packs.", true, BadgeLabel: "32 PACK"),
            new("minesweeper", "Minesweeper", "#fb7185", "Neon Grid", "Safe first click, wave-reveal cascade combos, and chord reveals.", true),
            new("neon-slope", "Neon Slope", "#22d3ee", "3D Tunnel", "High-speed endless tunnel runner with gem streaks.", true),
            new("merge-2048", "2048 Neon", "#f59e0b", "Tile Puzzle", "Smooth sliding neon tiles and shockwave merges to 2048 and beyond.", true),
            new("wacky-wheels", "Wacky Wheels", "#22c55e", "6-Stage Cup", "6-stage Stunt Cup campaign, Alpine Ski-Jump finale, and custom level editor.", true, BadgeLabel: "6 STAGES"),
            new("brick-breaker", "Cyber Breakout", "#ec4899", "10 Levels", "10-level neon brick breaker with warp-in waves, lasers, and multiball.", true, BadgeLabel: "10 LVLS"),
            new("hextris", "Hextris Neon", "#a855f7", "Hex Match", "Catch falling colored bars on the rotating hexagon.", true),
            new("meme-merge", "Meme Merge", "#facc15", "Meme Drop", "Drop and merge classic memes with juicy physics to summon The Rock.", true),
            new("godzilla-rampage", "Godzilla Rampage", "#65a30d", "Voxel Kaiju", "Rampage a voxel city as the orb-kaiju and save Baby Bronny from the tower!", true),
            new("subway-surfer", "Subway Surfer", "#f97316", "3D Runner", "Dash 3 subway tracks, vault moving trains, ride hoverboards, and stack coins!", true),
            new("nova-royale", "Nova Royale", "#c8ff3e", "Battle Royale", "Squad expedition & solo battle royale with 5 weapons and mutations.", true),
            new("chimney-drop", "Chimney Drop", "#ef4444", "Holiday Drop", "Time Santa's gifts into snowy chimneys against shifting winds and build delivery combos.", true, IsNew: true)
        ];
    }
}
