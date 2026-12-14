using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using System.Xml;
using System.Xml.Linq;

namespace FamilyVault.Files.Security;

public sealed record StickerThemePreset(
    string Id,
    string Label,
    string StyleDirection,
    string Icon = "✨",
    string Accent = "#2563eb");

public static partial class StickerGeneratorRules
{
    public const int MaxWords = 5;
    public const int MaxPromptChars = 50;
    public const int MaxGraffitiWordChars = 14;
    public const int MaxSvgBytes = 32768;
    public const int MaxSmallSvgBytes = 12288;
    public const int MaxSmallSvgElements = 45;
    public const int MaxStatusTagChars = 30;

    public static int MaxWordsForTheme(StickerThemePreset theme) =>
        string.Equals(theme.Id, "street-graffiti", StringComparison.OrdinalIgnoreCase) ? 1 : MaxWords;

    public static int MaxCharsForTheme(StickerThemePreset theme) =>
        string.Equals(theme.Id, "street-graffiti", StringComparison.OrdinalIgnoreCase) ? MaxGraffitiWordChars : MaxPromptChars;

    public static readonly IReadOnlyList<StickerThemePreset> ProfileThemes =
    [
        new("minimal-executive", "Minimal", "Clean, understated corporate vector minimalism, refined thin strokes (#0b1f3a, #334155), pure geometric elegance, spacious layout, subtle luxury."),
        new("architectural-line", "Blueprint", "Precise architectural blueprint line-work, refined geometric construction lines, slate (#1e293b) and steel blue (#3b82f6) accents, drafting precision."),
        new("modern-heraldic", "Heraldic", "Sophisticated heraldic crest and signet shield style, deep navy (#0b1f3a), gold leaf (#d97706), balanced royal symmetry, timeless seal aesthetic."),
        new("fine-lineart", "Line Art", "Delicate continuous single-line art, understated botanical and organic silhouettes, warm charcoal (#1f2937) and sage (#059669) tones, organic sophistication."),
        new("geometric-deco", "Art Deco", "Luxurious Art Deco geometric symmetry, metallic brass and antique gold accents, stepped chevron motifs, crisp sharp vector balance."),
        new("classic-monogram", "Monogram", "Timeless signet ring and wax monogram style, circular framing, elegant typography / initials, dignified premium seal aesthetic."),
        new("valdavid-outdoors", "Nature", "Laurentian mountain adventure patch style, pine forest greens, granite crag grays, warm sunset amber, outdoor climbing/nature badge."),
        new("mtl-quebec", "Quebec", "Iconic Montreal and Quebec local pop-art sticker style, royal blue, warm maple gold, bold graphic shapes.")
    ];

    public static readonly IReadOnlyList<StickerThemePreset> Themes =
    [
        new(
            "comic-pop",
            "Comic Pop",
            "Bold cartoon and viral meme die-cut vinyl sticker. Chunky white outer backing border (stroke=\"#ffffff\" stroke-width=\"6\"), crisp thick black ink outlines (stroke=\"#111827\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"), punchy primary colors (#facc15, #ef4444, #2563eb), exaggerated expressive face or dynamic comic starburst and motion lines. Optional bold 1-2 word comic caption pill if helpful.",
            "💥",
            "#ef4444"),
        new(
            "cyber-neon",
            "Cyber Neon",
            "Electric arcade and synthwave neon sticker on a dark obsidian badge silhouette (#0f172a with a crisp glowing cyan or magenta rim stroke). Vivid neon accents (#22d3ee, #f43f5e, #a855f7, #a3e635), sleek geometric highlights, and subtle glow built ONLY with <feGaussianBlur> + <feMerge> or layered semi-transparent strokes. Do NOT use a white border.",
            "⚡",
            "#06b6d4"),
        new(
            "pixel-16bit",
            "Pixel 16-Bit",
            "Crisp retro 16-bit SNES arcade and blocky voxel pixel-art sticker built strictly from clean grid-aligned <rect> blocks on an integer pixel grid (multiples of 6 units on 0..120). Zero curved paths or soft gradients; stepped blocky silhouette with dark #111827 pixel border, vibrant retro colors (#22c55e, #38bdf8, #facc15, #f97316, #ec4899), and crisp white highlight pixels.",
            "👾",
            "#10b981"),
        new(
            "kawaii-chibi",
            "Kawaii Chibi",
            "Adorable cozy pastel chibi mascot illustration. Soft chubby rounded shapes, oversized glossy dark eyes with bright white sparkle catchlights, rosy pink blush cheeks (#fda4af), warm pastel palette (#fed7aa, #fbcfe8, #fef3c7, #a7f3d0, #ddd6fe), gentle warm dark-plum outlines (stroke=\"#3b1f2b\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"), soft white die-cut rim, and tiny sparkles or hearts.",
            "🌸",
            "#ec4899"),
        new(
            "street-graffiti",
            "Graffiti Tag",
            "Pure street-graffiti typography sticker — do NOT draw characters or objects; render ONLY the single word itself as huge, bold, stylized graffiti bubble/wildstyle lettering filling the 120x120 canvas (x=10..110). Tilt the word dynamically (around -7 to -10 degrees), stagger or slightly overlap bold chunky letters (font-family=\"Impact, 'Arial Black', sans-serif\" font-weight=\"900\"), and layer from back to front: (1) vivid spray-paint splatter burst & dots backdrop, (2) chunky white vinyl die-cut outer sticker keyline, (3) heavy 3D offset jet-black extruded block shadow (#09090b shifted down-right), (4) thick jet-black outer letter outline drawn behind the fill (using paint-order=\"stroke\" or stacked stroke-then-fill layers so letters stay 100% legible), (5) vibrant multi-stop spray-art linearGradient fill (#ec4899 hot pink, #f97316 orange, #facc15 yellow, or #22d3ee cyan to #a3e635 lime), (6) glossy white highlight streaks, bold hanging paint drips off the bottom letters, and a small tilted graffiti crown or arrow flourish. Scale font-size so the entire word fits cleanly inside x=12..108 without clipping.",
            "🎨",
            "#f97316"),
        new(
            "vinyl-3d",
            "3D Vinyl Toy",
            "Glossy collectible designer vinyl figure aesthetic. Plump sculptural 3D-shaded silhouette built with smooth multi-stop <radialGradient> and <linearGradient> fills, soft rim lighting, crisp curved white specular highlight crescents (opacity=\"0.65\"), gentle colored edges instead of heavy black outlines, and a clean <feDropShadow> for depth.",
            "🧸",
            "#8b5cf6")
    ];

    private static readonly HashSet<string> BlockedTerms = new(StringComparer.OrdinalIgnoreCase)
    {
        "nude", "naked", "nsfw", "porn", "sex", "sexy", "xxx", "erotic", "hentai", "boob", "boobs", "breast", "penis", "vagina", "dick", "cock", "pussy", "ass", "butt", "fetish",
        "fuck", "shit", "bitch", "cunt", "slut", "whore", "bastard", "asshole", "motherfucker", "fag", "faggot", "nigger", "nigga", "retard",
        "kill", "murder", "suicide", "die", "blood", "gore", "corpse", "decapitate", "torture", "terrorist", "hitler", "nazi", "swastika",
        "gun", "rifle", "pistol", "cocaine", "heroin", "meth", "weed", "marijuana", "bong", "cigarette", "vape", "alcohol", "vodka", "beer"
    };

    private static readonly HashSet<string> AllowedElements = new(StringComparer.OrdinalIgnoreCase)
    {
        "svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon",
        "text", "tspan", "defs", "linearGradient", "radialGradient", "stop", "pattern",
        "filter", "feDropShadow", "feGaussianBlur", "feOffset", "feBlend", "feMerge", "feMergeNode", "feFlood", "feComposite", "feColorMatrix",
        "clipPath", "mask"
    };

    private static readonly HashSet<string> FilterPrimitiveElements = new(StringComparer.OrdinalIgnoreCase)
    {
        "feDropShadow", "feGaussianBlur", "feOffset", "feBlend", "feMerge", "feFlood", "feComposite", "feColorMatrix"
    };

    private static readonly HashSet<string> ShapeElements = new(StringComparer.OrdinalIgnoreCase)
    {
        "path", "circle", "ellipse", "rect", "line", "polyline", "polygon", "text"
    };

    private static readonly HashSet<string> AllowedAttributes = new(StringComparer.OrdinalIgnoreCase)
    {
        "id", "viewBox", "xmlns", "width", "height", "x", "y", "x1", "y1", "x2", "y2",
        "cx", "cy", "r", "rx", "ry", "d", "points", "transform",
        "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-dasharray", "stroke-dashoffset", "stroke-opacity",
        "opacity", "filter", "clip-path", "mask",
        "offset", "stop-color", "stop-opacity", "gradientUnits", "gradientTransform", "spreadMethod", "fx", "fy",
        "patternUnits", "patternContentUnits", "patternTransform",
        "dx", "dy", "stdDeviation", "flood-color", "flood-opacity", "in", "in2", "result", "mode", "operator", "k1", "k2", "k3", "k4", "type", "values",
        "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "letter-spacing", "paint-order"
    };

    private static readonly HashSet<string> SafeStyleProperties = new(StringComparer.OrdinalIgnoreCase)
    {
        "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
        "stroke-dasharray", "stroke-dashoffset", "stroke-opacity", "opacity", "stop-color", "stop-opacity",
        "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "letter-spacing", "paint-order"
    };

    [GeneratedRegex(@"[^\p{L}\p{N}]+", RegexOptions.CultureInvariant)]
    private static partial Regex WordSplitRegex();

    [GeneratedRegex(@"\s+", RegexOptions.CultureInvariant)]
    private static partial Regex SpaceCollapseRegex();

    [GeneratedRegex(@"&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)", RegexOptions.CultureInvariant)]
    private static partial Regex UnescapedAmpRegex();

    [GeneratedRegex(@"url\(\s*['""]?#([^)'""\s]+)['""]?\s*\)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant)]
    private static partial Regex UrlFragmentRegex();

    public static StickerThemePreset NormalizeChatTheme(string? themeId)
    {
        var clean = (themeId ?? "").Trim();
        foreach (var theme in Themes)
        {
            if (string.Equals(theme.Id, clean, StringComparison.OrdinalIgnoreCase))
            {
                return theme;
            }
        }

        var mappedId = clean.ToLowerInvariant() switch
        {
            "meme-pop" or "comic-boom" or "hoops-court" or "dojo-karate" => "comic-pop",
            "gamer-badge" or "vaporwave" or "y2k-chrome" or "holo-foil" => "cyber-neon",
            "voxel-craft" or "retro-pixel" => "pixel-16bit",
            "anime-chibi" or "cozy-lofi" or "spooky-cute" or "valdavid-outdoors" => "kawaii-chibi",
            "street-skate" or "graffiti-tag" or "mtl-quebec" => "street-graffiti",
            "3d-mascot" => "vinyl-3d",
            _ => Themes[0].Id
        };

        return Themes.First(t => t.Id == mappedId);
    }

    public static StickerThemePreset NormalizeProfileTheme(string? themeId)
    {
        var clean = (themeId ?? "").Trim();
        foreach (var theme in ProfileThemes)
        {
            if (string.Equals(theme.Id, clean, StringComparison.OrdinalIgnoreCase))
            {
                return theme;
            }
        }

        return ProfileThemes[0];
    }

    public static StickerThemePreset NormalizeTheme(string? themeId)
    {
        var clean = (themeId ?? "").Trim();
        foreach (var theme in ProfileThemes)
        {
            if (string.Equals(theme.Id, clean, StringComparison.OrdinalIgnoreCase))
            {
                return theme;
            }
        }

        return NormalizeChatTheme(clean);
    }

    public static string NormalizePrompt(string? prompt, StickerThemePreset? theme = null)
    {
        var maxWords = theme is null ? MaxWords : MaxWordsForTheme(theme);
        var maxChars = theme is null ? MaxPromptChars : MaxCharsForTheme(theme);
        var isSingleWord = maxWords == 1;

        if (string.IsNullOrWhiteSpace(prompt))
        {
            throw new DirectMessageValidationException(isSingleWord
                ? "Write 1 word for your Graffiti Tag (e.g. BOOM, BRUH, GOAT)."
                : "Write 1 to 5 words for your sticker.");
        }

        var sb = new StringBuilder(prompt.Length);
        foreach (var ch in prompt)
        {
            if (!char.IsControl(ch) && ch is not ('<' or '>' or '`' or '{' or '}'))
            {
                sb.Append(ch);
            }
        }

        var collapsed = SpaceCollapseRegex().Replace(sb.ToString(), " ").Trim();
        if (collapsed.Length == 0)
        {
            throw new DirectMessageValidationException(isSingleWord
                ? "Write 1 word for your Graffiti Tag (e.g. BOOM, BRUH, GOAT)."
                : "Write 1 to 5 words for your sticker.");
        }

        var words = collapsed.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (words.Length == 0 || words.Length > maxWords)
        {
            throw new DirectMessageValidationException(isSingleWord
                ? "Graffiti Tag takes 1 word max (e.g. BOOM, BRUH, GOAT)."
                : $"Keep your sticker prompt to {maxWords} words max.");
        }

        if (collapsed.Length > maxChars)
        {
            throw new DirectMessageValidationException(isSingleWord
                ? $"Keep your Graffiti Tag word to {maxChars} characters max."
                : $"Keep your sticker prompt to {maxChars} characters.");
        }

        var tokens = WordSplitRegex().Split(collapsed);
        foreach (var token in tokens)
        {
            if (!string.IsNullOrEmpty(token) && BlockedTerms.Contains(token))
            {
                throw new DirectMessageValidationException("Keep your sticker idea friendly and family-safe.");
            }
        }

        return collapsed;
    }

    public static string NormalizeStatusTag(string? tag)
    {
        if (string.IsNullOrWhiteSpace(tag))
        {
            return "";
        }

        var sb = new StringBuilder(tag.Length);
        foreach (var ch in tag)
        {
            if (!char.IsControl(ch) && ch is not ('<' or '>' or '`' or '{' or '}'))
            {
                sb.Append(ch);
            }
        }

        var collapsed = SpaceCollapseRegex().Replace(sb.ToString(), " ").Trim();
        if (collapsed.Length > MaxStatusTagChars)
        {
            throw new DirectMessageValidationException($"Keep your title or status to {MaxStatusTagChars} characters.");
        }

        var tokens = WordSplitRegex().Split(collapsed);
        foreach (var token in tokens)
        {
            if (!string.IsNullOrEmpty(token) && BlockedTerms.Contains(token))
            {
                throw new DirectMessageValidationException("Keep your title or status friendly and family-safe.");
            }
        }

        return collapsed;
    }

    public static IReadOnlyList<OpenRouterTurn> BuildMessages(
        StickerThemePreset theme,
        string cleanPrompt,
        bool isRetry = false)
    {
        var system = """
            You are an expert vector illustrator designing expressive SVG stickers for a family chat app.
            Output ONLY raw valid SVG code starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"> and ending with </svg>.
            Do NOT wrap the output in markdown fences or explanations, and do NOT write commentary. Begin immediately with <svg and end with </svg>.
            Design & Technical Rules:
            1. Canvas: viewBox="0 0 120 120". Keep all artwork within coordinates 8..112 so nothing clips.
            2. Concise & Complete: Keep the SVG clean and efficient (under 65 elements) so it completes cleanly without truncation.
            3. Theme Fidelity: Follow the requested Theme Style direction strictly for borders, silhouette backing, outlines, shading, and color palette.
            4. Attributes Only: Always use direct SVG presentation attributes (fill, stroke, stroke-width, opacity, stop-color). NEVER use inline style="..." attributes or <style> tags.
            5. Safe SVG Subset: Only use standard shapes (<path>, <circle>, <ellipse>, <rect>, <line>, <polyline>, <polygon>, <text>) plus <defs> with <linearGradient>, <radialGradient>, or simple <filter> (<feDropShadow> or <feGaussianBlur> + <feMerge>). NEVER use <pattern>, <use>, <image>, <script>, <foreignObject>, <feTurbulence>, <feSpecularLighting>, or external URLs.
            6. XML Safety: Escape ampersands as &amp; inside any <text>.
            7. Child-Safe Guardrail: Keep artwork 100% wholesome, playful, and kid-safe. If the subject is inappropriate, violent, or unsafe, draw a cute confused robot with a question mark instead.
            """;

        var retryHint = isRetry
            ? "\nImportant retry constraint: Keep geometry clean and simple (15-35 shapes), ensure valid closed XML tags, and stick to solid fills and simple linearGradient/radialGradient."
            : "";

        var isGraffitiWord = string.Equals(theme.Id, "street-graffiti", StringComparison.OrdinalIgnoreCase);
        var user = isGraffitiWord
            ? $"Theme style: {theme.Label} ({theme.StyleDirection})\nGraffiti word to letter (render this exact word in uppercase): {cleanPrompt.ToUpperInvariant()}\nDraw ONLY this single word as an expressive, high-impact, 100% legible street-graffiti lettering sticker filling the 120x120 canvas with zero clipped letters.{retryHint}"
            : $"Theme style: {theme.Label} ({theme.StyleDirection})\nSticker subject (5 words max): {cleanPrompt}\nDraw a rich, expressive, instantly recognizable SVG sticker matching this exact theme now.{retryHint}";

        return
        [
            new OpenRouterTurn("system", system),
            new OpenRouterTurn("user", user)
        ];
    }

    public static IReadOnlyList<OpenRouterTurn> BuildBadgeMessages(StickerThemePreset theme, string cleanPrompt)
    {
        var system = """
            You are an expert graphic and icon vector designer creating compact 64x64 personal emblems, seals, and badges for a professional web app.
            Output ONLY raw valid SVG code starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"> and ending with </svg>.
            Do NOT wrap the output in markdown fences or write any commentary.
            Strict Size, Style & Safety Rules:
            1. Canvas: viewBox="0 0 64 64". Keep all shapes within 4..60.
            2. Small & Fast: Use 8 to 28 concise SVG elements maximum. Use integer or 1-decimal coordinates so the SVG stays under 4 KB and renders sharply at 28x28px.
            3. Icon Clarity: Design a refined, centered emblem/crest with high contrast, a strong backing silhouette or shield/circle frame, and crisp strokes (stroke-width="2.5" to "3.5"). Avoid tiny text.
            4. Safe for Teen & Family Guardrail: Must be 100% wholesome, professional, and family-safe (safe for teens and kids: strictly no weapons, violence, adult content, or offensive material). If the prompt is inappropriate or unsafe, draw an elegant minimalist crest with a star.
            5. Never use <script>, <image>, <foreignObject>, <style>, or external URLs.
            """;

        var user = $"Style preset: {theme.Label} ({theme.StyleDirection})\nBadge subject (1-5 words): {cleanPrompt}\nOutput the compact 64x64 SVG badge now.";

        return
        [
            new OpenRouterTurn("system", system),
            new OpenRouterTurn("user", user)
        ];
    }

    public static IReadOnlyList<OpenRouterTurn> BuildHeaderMotifMessages(StickerThemePreset theme, string cleanPrompt)
    {
        var system = """
            You are an expert vector designer creating a compact horizontal header bar accent motif (120x56).
            Output ONLY raw valid SVG code starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 56"> and ending with </svg>.
            Do NOT wrap the output in markdown fences or write any commentary.
            Strict Size, Style & Safety Rules:
            1. Canvas: viewBox="0 0 120 56". Transparent background (do NOT add a full-canvas background <rect>).
            2. Small & Fast: Use 8 to 24 concise SVG elements maximum (under 5 KB).
            3. Header Accent Style: Create a clean, elegant horizontal banner pattern or silhouette motif (e.g. architectural grid, serene horizon waves, alpine ridge, subtle geometric pinstripe, minimalist botanical lines) using white (#ffffff) and subtle accent fills with soft opacities (opacity="0.25" to "0.75") so it blends smoothly over any colored header bar.
            4. Safe for Teen & Family Guardrail: Must be 100% wholesome, professional, and family-safe (safe for teens and kids). If unsafe or inappropriate, draw clean architectural lines.
            5. Never use <script>, <image>, <foreignObject>, <style>, or external URLs.
            """;

        var user = $"Style preset: {theme.Label} ({theme.StyleDirection})\nHeader motif idea (1-5 words): {cleanPrompt}\nOutput the compact 120x56 SVG header motif now.";

        return
        [
            new OpenRouterTurn("system", system),
            new OpenRouterTurn("user", user)
        ];
    }

    public static IReadOnlyList<OpenRouterTurn> BuildBackgroundTileMessages(StickerThemePreset theme, string cleanPrompt)
    {
        var system = """
            You are an expert surface pattern designer creating a small, seamless-looking 80x80 repeating vector wallpaper tile.
            Output ONLY raw valid SVG code starting with <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"> and ending with </svg>.
            Do NOT wrap the output in markdown fences or write any commentary.
            Strict Size, Style & Safety Rules:
            1. Canvas: viewBox="0 0 80 80". Transparent background is MANDATORY (do NOT put a solid <rect> filling 80x80).
            2. Small & Fast: Use 6 to 22 concise geometric/line-art SVG elements maximum (under 4 KB).
            3. Repeating Wallpaper Style: Arrange 2 to 4 small, clean, evenly spaced geometric or organic motifs (around 16x16 to 24x24 each, placed near (20,20) and (60,60)) using clean strokes (#64748b or theme colors, stroke-width="1.5", fill-opacity="0.2") so when tiled across a webpage at low opacity it creates a sophisticated, understated professional wallpaper pattern.
            4. Safe for Teen & Family Guardrail: Must be 100% wholesome, professional, and family-safe (safe for teens and kids). If unsafe or inappropriate, draw a subtle geometric grid.
            5. Never use <script>, <image>, <foreignObject>, <style>, or external URLs.
            """;

        var user = $"Style preset: {theme.Label} ({theme.StyleDirection})\nWallpaper tile motif (1-5 words): {cleanPrompt}\nOutput the compact 80x80 transparent SVG pattern tile now.";

        return
        [
            new OpenRouterTurn("system", system),
            new OpenRouterTurn("user", user)
        ];
    }

    public static string SanitizeSvg(
        string? rawOutput,
        string viewBox = "0 0 120 120",
        int maxBytes = MaxSvgBytes,
        int maxElements = 0,
        bool preserveValidViewBox = true)
    {
        if (string.IsNullOrWhiteSpace(rawOutput))
        {
            throw new DirectMessageValidationException("The AI did not return a sticker. Try again.");
        }

        var start = rawOutput.IndexOf("<svg", StringComparison.OrdinalIgnoreCase);
        var end = rawOutput.LastIndexOf("</svg>", StringComparison.OrdinalIgnoreCase);
        if (start < 0 || end <= start)
        {
            throw new DirectMessageValidationException("The AI did not return valid SVG artwork. Try again.");
        }

        var xmlSlice = UnescapedAmpRegex().Replace(rawOutput[start..(end + "</svg>".Length)], "&amp;");
        if (Encoding.UTF8.GetByteCount(xmlSlice) > maxBytes)
        {
            throw new DirectMessageValidationException("The generated SVG was too large. Try a simpler idea.");
        }

        XDocument doc;
        try
        {
            var settings = new XmlReaderSettings
            {
                DtdProcessing = DtdProcessing.Prohibit,
                XmlResolver = null
            };
            using var stringReader = new StringReader(xmlSlice);
            using var xmlReader = XmlReader.Create(stringReader, settings);
            doc = XDocument.Load(xmlReader, LoadOptions.None);
        }
        catch (XmlException)
        {
            throw new DirectMessageValidationException("The AI returned malformed SVG shapes. Try again.");
        }

        var root = doc.Root;
        if (root is null || !string.Equals(root.Name.LocalName, "svg", StringComparison.OrdinalIgnoreCase))
        {
            throw new DirectMessageValidationException("The AI did not return an SVG root element.");
        }

        var originalViewBox = root.Attributes()
            .FirstOrDefault(a => string.Equals(a.Name.LocalName, "viewBox", StringComparison.OrdinalIgnoreCase))
            ?.Value;

        XNamespace svgNs = "http://www.w3.org/2000/svg";
        SanitizeElementRecursive(root, svgNs);
        PruneEmptyDefsAndDanglingUrls(root);

        if (maxElements > 0)
        {
            var shapes = root.Descendants()
                .Where(el => ShapeElements.Contains(el.Name.LocalName))
                .ToList();
            if (shapes.Count > maxElements)
            {
                foreach (var extra in shapes.Skip(maxElements))
                {
                    extra.Remove();
                }
            }
        }

        var resolvedViewBox = preserveValidViewBox && TryNormalizeSquareViewBox(originalViewBox, out var parsedViewBox)
            ? parsedViewBox
            : viewBox;
        root.SetAttributeValue("viewBox", resolvedViewBox);
        root.Attribute("width")?.Remove();
        root.Attribute("height")?.Remove();

        var hasVisibleShape = root.Descendants()
            .Any(el => ShapeElements.Contains(el.Name.LocalName));
        if (!hasVisibleShape)
        {
            throw new DirectMessageValidationException("The AI returned an empty sticker. Try again.");
        }

        var output = root.ToString(SaveOptions.DisableFormatting);
        if (Encoding.UTF8.GetByteCount(output) > maxBytes)
        {
            throw new DirectMessageValidationException("The generated SVG was too large. Try a simpler idea.");
        }

        return output;
    }

    private static bool TryNormalizeSquareViewBox(string? rawViewBox, out string normalized)
    {
        normalized = "";
        if (string.IsNullOrWhiteSpace(rawViewBox))
        {
            return false;
        }

        var parts = rawViewBox.Split([' ', ',', '\t', '\r', '\n'], StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length != 4)
        {
            return false;
        }

        Span<double> nums = stackalloc double[4];
        for (var i = 0; i < 4; i++)
        {
            if (!double.TryParse(parts[i], NumberStyles.Float, CultureInfo.InvariantCulture, out nums[i])
                || !double.IsFinite(nums[i]))
            {
                return false;
            }
        }

        var w = nums[2];
        var h = nums[3];
        if (w < 24 || w > 2048 || h < 24 || h > 2048)
        {
            return false;
        }

        if (Math.Max(w / h, h / w) > 1.5)
        {
            return false;
        }

        normalized = string.Create(CultureInfo.InvariantCulture, $"{nums[0]} {nums[1]} {w} {h}");
        return true;
    }

    private static void PruneEmptyDefsAndDanglingUrls(XElement root)
    {
        var filters = root.Descendants()
            .Where(el => string.Equals(el.Name.LocalName, "filter", StringComparison.OrdinalIgnoreCase))
            .ToList();
        foreach (var filter in filters)
        {
            if (!filter.Descendants().Any(d => FilterPrimitiveElements.Contains(d.Name.LocalName)))
            {
                filter.Remove();
            }
        }

        var gradients = root.Descendants()
            .Where(el => string.Equals(el.Name.LocalName, "linearGradient", StringComparison.OrdinalIgnoreCase)
                         || string.Equals(el.Name.LocalName, "radialGradient", StringComparison.OrdinalIgnoreCase))
            .ToList();
        foreach (var grad in gradients)
        {
            if (!grad.Elements().Any(c => string.Equals(c.Name.LocalName, "stop", StringComparison.OrdinalIgnoreCase)))
            {
                grad.Remove();
            }
        }

        var containers = root.Descendants()
            .Where(el => string.Equals(el.Name.LocalName, "clipPath", StringComparison.OrdinalIgnoreCase)
                         || string.Equals(el.Name.LocalName, "mask", StringComparison.OrdinalIgnoreCase)
                         || string.Equals(el.Name.LocalName, "pattern", StringComparison.OrdinalIgnoreCase))
            .ToList();
        foreach (var container in containers)
        {
            if (!container.Descendants().Any(d => ShapeElements.Contains(d.Name.LocalName)))
            {
                container.Remove();
            }
        }

        var validIds = new HashSet<string>(StringComparer.Ordinal);
        foreach (var el in root.DescendantsAndSelf())
        {
            var idAttr = el.Attribute("id")?.Value;
            if (!string.IsNullOrWhiteSpace(idAttr))
            {
                validIds.Add(idAttr.Trim());
            }
        }

        string[] refAttrNames = ["filter", "clip-path", "mask", "fill", "stroke"];
        foreach (var el in root.DescendantsAndSelf())
        {
            foreach (var attrName in refAttrNames)
            {
                var attr = el.Attribute(attrName);
                if (attr is null)
                {
                    continue;
                }

                var match = UrlFragmentRegex().Match(attr.Value);
                if (!match.Success)
                {
                    continue;
                }

                var targetId = match.Groups[1].Value;
                if (!validIds.Contains(targetId))
                {
                    if (string.Equals(attrName, "fill", StringComparison.Ordinal))
                    {
                        attr.Value = "#64748b";
                    }
                    else
                    {
                        attr.Remove();
                    }
                }
            }
        }
    }

    private static void SanitizeElementRecursive(XElement element, XNamespace svgNs)
    {
        element.Name = svgNs + element.Name.LocalName;

        var children = element.Elements().ToList();
        foreach (var child in children)
        {
            if (!AllowedElements.Contains(child.Name.LocalName))
            {
                child.Remove();
                continue;
            }

            SanitizeElementRecursive(child, svgNs);
        }

        var attrs = element.Attributes().ToList();
        var styleAttr = attrs.FirstOrDefault(a => !a.IsNamespaceDeclaration && string.Equals(a.Name.LocalName, "style", StringComparison.OrdinalIgnoreCase));
        if (styleAttr is not null)
        {
            PromoteSafeInlineStyles(element, styleAttr.Value);
            styleAttr.Remove();
            attrs = element.Attributes().ToList();
        }

        foreach (var attr in attrs)
        {
            if (attr.IsNamespaceDeclaration)
            {
                if (attr.Name.LocalName is not "xmlns")
                {
                    attr.Remove();
                }

                continue;
            }

            var name = attr.Name.LocalName;
            var val = (attr.Value ?? "").Trim();
            if (!AllowedAttributes.Contains(name)
                || name.StartsWith("on", StringComparison.OrdinalIgnoreCase)
                || ContainsUnsafeReference(val))
            {
                attr.Remove();
                continue;
            }

            if (attr.Name.Namespace != XNamespace.None)
            {
                attr.Remove();
                element.SetAttributeValue(name, val);
            }
        }
    }

    private static void PromoteSafeInlineStyles(XElement element, string? styleValue)
    {
        if (string.IsNullOrWhiteSpace(styleValue))
        {
            return;
        }

        foreach (var decl in styleValue.Split(';', StringSplitOptions.RemoveEmptyEntries))
        {
            var colon = decl.IndexOf(':');
            if (colon <= 0)
            {
                continue;
            }

            var prop = decl[..colon].Trim().ToLowerInvariant();
            var val = decl[(colon + 1)..].Trim();
            if (val.Length == 0 || !SafeStyleProperties.Contains(prop) || ContainsUnsafeReference(val))
            {
                continue;
            }

            if (element.Attribute(prop) is null)
            {
                element.SetAttributeValue(prop, val);
            }
        }
    }

    private static bool ContainsUnsafeReference(string value)
    {
        if (value.Contains("javascript:", StringComparison.OrdinalIgnoreCase)
            || value.Contains("data:", StringComparison.OrdinalIgnoreCase)
            || value.Contains("http://", StringComparison.OrdinalIgnoreCase)
            || value.Contains("https://", StringComparison.OrdinalIgnoreCase)
            || value.Contains("//", StringComparison.OrdinalIgnoreCase)
            || value.Contains("<script", StringComparison.OrdinalIgnoreCase)
            || value.Contains("expression(", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        var urlIdx = value.IndexOf("url(", StringComparison.OrdinalIgnoreCase);
        if (urlIdx >= 0)
        {
            var after = value[(urlIdx + 4)..].TrimStart(' ', '\'', '"');
            if (!after.StartsWith('#'))
            {
                return true;
            }
        }

        return false;
    }
}
