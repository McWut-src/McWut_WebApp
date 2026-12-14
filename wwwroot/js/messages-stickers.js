// McWut Messages Preset Stickers & Catalog
(() => {
    const REACTIONS = ["❤️", "💀", "😭", "🔥", "👍", "🗿", "👀", "🫡"];
    const QUICK_EMOJIS = ["💀", "😭", "🔥", "🗿", "👀", "🫡", "🧢", "🤡", "🥋", "🛹", "✨", "❤️", "👍", "🍕", "🎮", "💯"];
    const PACKS = [
        { id: "memes", label: "Memes", icon: "🔥" },
        { id: "quebec", label: "Quebec", icon: "⚜️" },
        { id: "street", label: "Street", icon: "⚡" },
        { id: "vibes", label: "Vibes", icon: "🌈" }
    ];
    const STICKERS = [
        // Memes & Emotions (23)
        { slug: "meme-rock-side-eye", label: "Bombastic Side-Eye", category: "memes", tags: "rock eyebrow vine boom" },
        { slug: "meme-six-seven", label: "Six Seven (67)", category: "memes", tags: "67 number" },
        { slug: "meme-lol", label: "LOL", category: "memes", tags: "laugh funny" },
        { slug: "meme-lmao", label: "LMAO", category: "memes", tags: "laugh funny" },
        { slug: "meme-big-w", label: "Big W", category: "memes", tags: "win victory" },
        { slug: "meme-take-l", label: "Take the L", category: "memes", tags: "lose fail" },
        { slug: "meme-bruh", label: "BRUH", category: "memes", tags: "neutral face" },
        { slug: "meme-this-is-fine", label: "This Is Fine", category: "memes", tags: "coffee fire dog" },
        { slug: "meme-head-empty", label: "Head Empty", category: "memes", tags: "blank brain" },
        { slug: "meme-im-dead", label: "I'm Dead", category: "memes", tags: "laughing skull" },
        { slug: "emotion-rage-mode", label: "Rage Mode", category: "memes", tags: "angry mad red" },
        { slug: "emotion-ugly-cry", label: "Ugly Cry", category: "memes", tags: "sad tears" },
        { slug: "emotion-eye-roll", label: "Eye Roll", category: "memes", tags: "annoyed sassy" },
        { slug: "meme-skull", label: "Dead / Skull", category: "memes", tags: "skeleton rip" },
        { slug: "meme-side-eye", label: "Side Eye", category: "memes", tags: "suspicious look" },
        { slug: "meme-crying-laughing", label: "Sobbing Laugh", category: "memes", tags: "tears joy" },
        { slug: "meme-chad-stone", label: "Moyai Chad", category: "memes", tags: "moai sigma statue" },
        { slug: "meme-cap", label: "No Cap", category: "memes", tags: "hat blue lie" },
        { slug: "meme-fire", label: "Straight Fire", category: "memes", tags: "flame lit hot" },
        { slug: "meme-clown", label: "Clown", category: "memes", tags: "funny circus" },
        { slug: "meme-salute", label: "Salute", category: "memes", tags: "respect o7" },
        { slug: "meme-shades", label: "Deal With It", category: "memes", tags: "sunglasses cool" },
        { slug: "meme-dizzy", label: "Dizzy Melt", category: "memes", tags: "melting spiral" },

        // Quebec, Montreal & Action (19)
        { slug: "karate-kick", label: "Flying Kick", category: "quebec", tags: "dojo martial arts" },
        { slug: "karate-board-break", label: "Board Break", category: "quebec", tags: "dojo wood punch" },
        { slug: "karate-headband", label: "Rising Spirit", category: "quebec", tags: "dojo martial arts" },
        { slug: "karate-trophy", label: "Martial Arts Trophy", category: "quebec", tags: "dojo champion" },
        { slug: "skate-deck", label: "Street Deck", category: "quebec", tags: "skateboard" },
        { slug: "skate-halfpipe", label: "Big Air Halfpipe", category: "quebec", tags: "skateboard ramp" },
        { slug: "skate-sneaker", label: "Skater Sneaker", category: "quebec", tags: "shoe skate" },
        { slug: "skate-cone-ollie", label: "Cone Ollie", category: "quebec", tags: "skateboard jump" },
        { slug: "roller-skate", label: "Rink Rats", category: "quebec", tags: "roller skate" },
        { slug: "valdavid-climb", label: "Val-David Bouldering", category: "quebec", tags: "climbing rock" },
        { slug: "valdavid-pine", label: "Laurentian Pines", category: "quebec", tags: "forest tree nature" },
        { slug: "valdavid-chalet", label: "Val-David Chalet", category: "quebec", tags: "cabin mountain" },
        { slug: "mtl-cone", label: "Montreal Orange Cone", category: "quebec", tags: "construction traffic" },
        { slug: "mtl-bagel", label: "Wood-Fired Bagel", category: "quebec", tags: "food breakfast" },
        { slug: "mtl-metro", label: "Montreal Metro", category: "quebec", tags: "subway train stm" },
        { slug: "mtl-poutine", label: "Epic Poutine", category: "quebec", tags: "fries cheese gravy food" },
        { slug: "mtl-farine", label: "Farine Five Roses", category: "quebec", tags: "montreal sign" },
        { slug: "qc-fleurdelis", label: "Fleur-de-lis", category: "quebec", tags: "quebec flag" },
        { slug: "qc-sirop", label: "Sirop d'Érable", category: "quebec", tags: "maple syrup food" },

        // Street, Grunge & Y2K (24)
        { slug: "patched-heart", label: "Patched Heart", category: "street", tags: "love bandage" },
        { slug: "flame-heart", label: "Flame Heart", category: "street", tags: "fire love" },
        { slug: "barbed-heart", label: "Barbed Heart", category: "street", tags: "grunge love" },
        { slug: "chrome-bolt", label: "Chrome Bolt", category: "street", tags: "lightning y2k" },
        { slug: "skull-cans", label: "Skull Cans", category: "street", tags: "music headphones" },
        { slug: "cherry-bomb", label: "Cherry Bomb", category: "street", tags: "punk fruit" },
        { slug: "halo-horn-smiley", label: "Halo & Horn", category: "street", tags: "angel devil emoji" },
        { slug: "shades-smiley", label: "Too Cool", category: "street", tags: "sunglasses smile" },
        { slug: "chain-smiley", label: "Chain Smile", category: "street", tags: "bling emoji" },
        { slug: "iridescent-cd", label: "Iridescent Disc", category: "street", tags: "music y2k dvd" },
        { slug: "spiked-flail", label: "Spiked Flail", category: "street", tags: "metal punk" },
        { slug: "area-alien", label: "Area 51", category: "street", tags: "space extraterrestrial" },
        { slug: "ufo-beam", label: "Beam It Up", category: "street", tags: "alien spaceship" },
        { slug: "toxic-slime", label: "Toxic Slime", category: "street", tags: "neon green goo" },
        { slug: "toxic-potion", label: "Toxic Potion", category: "street", tags: "bottle neon" },
        { slug: "flip-phone", label: "Y2K Flip", category: "street", tags: "retro mobile" },
        { slug: "cyber-pocket", label: "Cyber Pocket", category: "street", tags: "tamagotchi handheld" },
        { slug: "boombox", label: "Boombox", category: "street", tags: "music stereo" },
        { slug: "vhs-tape", label: "Rewind Time", category: "street", tags: "retro video" },
        { slug: "doom-cassette", label: "Doom Cassette", category: "street", tags: "music tape" },
        { slug: "glitch-tv", label: "No Signal", category: "street", tags: "static screen" },
        { slug: "glitch-eye", label: "Glitch Eye", category: "street", tags: "cyber watching" },
        { slug: "safety-pin", label: "Punk Pin", category: "street", tags: "grunge metal" },
        { slug: "vibe-spraycan", label: "Graffiti Spray", category: "street", tags: "paint art" },

        // Vibes, Gaming & Cute (18)
        { slug: "vibe-controller", label: "Pro Controller", category: "vibes", tags: "gaming console" },
        { slug: "vibe-headphones", label: "Street Cans", category: "vibes", tags: "music audio" },
        { slug: "vibe-cassette", label: "Lofi Tape", category: "vibes", tags: "music chill" },
        { slug: "vibe-boba", label: "Iced Matcha / Boba", category: "vibes", tags: "drink tea" },
        { slug: "vibe-polaroid", label: "Instant Polaroid", category: "vibes", tags: "photo camera" },
        { slug: "vibe-star", label: "Cyber Starburst", category: "vibes", tags: "sparkle y2k" },
        { slug: "crying-star", label: "Crying Star", category: "vibes", tags: "sad cute" },
        { slug: "sleepy-moon", label: "Sleepy Moon", category: "vibes", tags: "night tired" },
        { slug: "storm-cloud", label: "Temper Cloud", category: "vibes", tags: "rain lightning mood" },
        { slug: "spooky-cutie", label: "Spooky Cutie", category: "vibes", tags: "ghost kawaii" },
        { slug: "mushroom-charm", label: "Shroom Charm", category: "vibes", tags: "cottagecore cute" },
        { slug: "cyber-butterfly", label: "Cyber Butterfly", category: "vibes", tags: "y2k wings" },
        { slug: "wired-rose", label: "Wired Rose", category: "vibes", tags: "flower love" },
        { slug: "rhinestone-crown", label: "Royalty", category: "vibes", tags: "queen king crown" },
        { slug: "magic-8ball", label: "Ask Again", category: "vibes", tags: "luck fortune" },
        { slug: "fuzzy-dice", label: "Fuzzy Dice", category: "vibes", tags: "lucky game" },
        { slug: "rocket-blast", label: "Rocket Blast", category: "vibes", tags: "space launch" },
        { slug: "vibe-battery", label: "2% Battery / DND", category: "vibes", tags: "tired low power" }
    ];

    window.McWutMessagesCatalog = {
        REACTIONS,
        QUICK_EMOJIS,
        PACKS,
        STICKERS
    };
})();
