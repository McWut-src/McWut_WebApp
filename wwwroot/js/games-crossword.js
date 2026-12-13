(function () {
    "use strict";

    window.McWutGames = window.McWutGames || {};
    var cwStage = document.getElementById("crossword-stage");

    // =========================================================================
    // MINI & MIDI CROSSWORD (32 PUZZLES ACROSS 4 THEMED PACKS: 5×5 & 7×7)
    // =========================================================================
    var CW_PACKS = {
        all: "All Packs",
        cozy: "Cozy Everyday",
        holiday: "Holiday & Winter",
        culture: "Food & Culture",
        midi: "Sunday 7×7"
    };

    var CW_PUZZLES = [
        // --- PACK 1: COZY EVERYDAY (10 puzzles, 5×5) ---
        {
            id: "woodland-cabin",
            pack: "cozy",
            title: "1. Woodland Cabin",
            rows: ["#CARE", "EATEN", "ABOUT", "RINSE", "SNEER"],
            across: [
                "Tender loving attention",
                "All gone from the dinner plate",
                "Roughly or concerning",
                "Wash away the soap suds",
                "Villain's curling lip"
            ],
            down: [
                "Listening organs or corn cobs",
                "Cozy log getaway in the woods",
                "Make amends for a slip-up",
                "Give an empty jar a second life",
                "Key that submits a form"
            ]
        },
        {
            id: "cozy-kitchen",
            pack: "cozy",
            title: "2. Cozy Kitchen",
            rows: ["FLAME", "EATER", "ABODE", "SONIC", "TREAT"],
            across: [
                "Candlelight or gas stove flicker",
                "Enthusiastic brunch guest",
                "Humble home sweet home",
                "Faster than the speed of sound",
                "Sweet bakery reward"
            ],
            down: [
                "Holiday banquet table spread",
                "Hard work or effort",
                "Make things right again",
                "News, podcasts, and cinema",
                "Stand upright, like a tent"
            ]
        },
        {
            id: "sunday-brunch",
            pack: "cozy",
            title: "3. Sunday Brunch",
            rows: ["TOAST", "RULER", "ATONE", "MENDS", "PRESS"],
            across: [
                "Crisp sourdough slice or clinked glasses",
                "Straightedge in a desk drawer",
                "Apologize and make amends",
                "Patches up a torn sweater",
                "French ___ coffee maker"
            ],
            down: [
                "Hike heavy-footed through snow",
                "Kind of space beyond Earth's sky",
                "Solo, without a crowd",
                "Drops a postcard in the mail",
                "Long braided lock of hair"
            ]
        },
        {
            id: "winter-scarf",
            pack: "cozy",
            title: "4. Winter Scarf",
            rows: ["SPARE", "COLON", "ALOUD", "RANGE", "FREED"],
            across: [
                "Extra tire in the trunk or bowling pickup",
                "Punctuation mark in 12:30 (:)",
                "How a bedtime story is read",
                "Kitchen stove or mountain chain",
                "Let out of the cage"
            ],
            down: [
                "Cozy knit wrap for chilly walks",
                "Like Arctic bears and fleeces",
                "All by oneself",
                "Rosy cheek makeup tint",
                "Wrapped up as the credits rolled"
            ]
        },
        {
            id: "bright-palette",
            pack: "cozy",
            title: "5. Bright Palette",
            rows: ["SMART", "COLOR", "ALIVE", "LAKES", "PRESS"],
            across: [
                "Clever and quick-witted",
                "Watercolor hue on a palette",
                "Thriving and full of energy",
                "Calm inland waters for kayaking",
                "Iron flat or push a button"
            ],
            down: [
                "Top of the head under your hair",
                "Back tooth for chewing crunchy apples",
                "Matching like two peas in a pod",
                "Wanders freely across the map",
                "Flowing curl or lock of hair"
            ]
        },
        {
            id: "fresh-start",
            pack: "cozy",
            title: "6. Fresh Start",
            rows: ["START", "THREE", "ROOFS", "ASSET", "PEER#"],
            across: [
                "Begin a brand-new chapter",
                "Trio count or a crowd's company",
                "Shingled house tops",
                "Valuable strength or nest-egg item",
                "Look closely or an equal colleague"
            ],
            down: [
                "Purse handle or watchband",
                "The ones over there",
                "Got up with the morning sun",
                "Direct someone to a good book",
                "Pop quiz or recipe trial run"
            ]
        },
        {
            id: "sweet-share",
            pack: "cozy",
            title: "7. Sweet Share",
            rows: ["SHARE", "EATEN", "ABOUT", "RINSE", "STEER"],
            across: [
                "Split the last slice of cake",
                "Polished off at dinner",
                "Approximately or regarding",
                "Quick splash under the faucet",
                "Guide the car's wheel"
            ],
            down: [
                "Browns a steak in a hot skillet",
                "Daily morning routine",
                "Make up for a mistake",
                "Bring your own tote bag again",
                "Step inside or press Return"
            ]
        },
        {
            id: "evening-dress",
            pack: "cozy",
            title: "8. Evening Dress",
            rows: ["BOAST", "ERROR", "ADORE", "RESTS", "DRESS"],
            across: [
                "Brag about a high score",
                "Typo that needs an eraser",
                "Love to pieces",
                "Takes a quiet afternoon nap",
                "Party gown or salad topping"
            ],
            down: [
                "Santa's snowy chin whiskers",
                "Request at a café counter",
                "Came up in conversation",
                "Organizes laundry by color",
                "Silky strand of hair"
            ]
        },
        {
            id: "maple-woods",
            pack: "cozy",
            title: "9. Maple Woods",
            rows: ["#CAMP", "ARMOR", "MAPLE", "INLAY", "DEER#"],
            across: [
                "Pitch a tent by the lake",
                "Knight's shining steel suit",
                "Syrup tree with autumn leaves",
                "Decorative wood pattern on a tabletop",
                "Graceful antlered forest grazer"
            ],
            down: [
                "Surrounded by or in the middle of",
                "Tall wading bird or construction lift",
                "More than enough",
                "Back chewing tooth",
                "What an owl hunts at dusk"
            ]
        },
        {
            id: "golden-honey",
            pack: "cozy",
            title: "10. Golden Honey",
            rows: ["##BAD", "#LATE", "HONEY", "AGES#", "DAY##"],
            across: [
                "Not good, like burnt toast",
                "Running behind schedule",
                "Sweet golden drizzle for tea",
                "Grows mellower over the years",
                "24-hour spin of the Earth"
            ],
            down: [
                "Owned or possessed",
                " meditative yoga exercise",
                "Bills and coins in a wallet",
                "Viewed with your own peepers",
                "Actor Taye ___ or playful wink"
            ]
        },

        // --- PACK 2: HOLIDAY & WINTER FIRESIDE (8 puzzles, 5×5) ---
        {
            id: "carol-singers",
            pack: "holiday",
            title: "11. Carol Singers",
            rows: ["#BASH", "ALPHA", "CAROL", "TROUT", "SENT#"],
            across: [
                "Festive holiday party",
                "First letter of the Greek alphabet",
                "Joyful Christmas song sung door-to-door",
                "Speckled freshwater stream fish",
                "Mailed off a holiday greeting card"
            ],
            down: [
                "Stage plays divisions",
                "Trumpet fanfare sound",
                "Baker's waist-tied kitchen cover",
                "Cheer out loud from the rooftops",
                "Come to a complete stop"
            ]
        },
        {
            id: "holly-boughs",
            pack: "holiday",
            title: "12. Holly Boughs",
            rows: ["EAST#", "CLAIM", "HOLLY", "ONSET", "#GASH"],
            across: [
                "Direction where the winter sun rises",
                "Baggage ___ carousel at the airport",
                " glossy green wreath leaf with red berries",
                "Arrival of the first December snow",
                "Deep scratch or cut"
            ],
            down: [
                "Sound bouncing across an alpine valley",
                "Come ___ for the sleigh ride!",
                "Zesty tomato dip for tortilla chips",
                "Ceramic squares on a hearth or scrabble rack",
                "Ancient legend of gods and heroes"
            ]
        },
        {
            id: "hot-cocoa",
            pack: "holiday",
            title: "13. Hot Cocoa",
            rows: ["#VEST", "SIXTH", "COCOA", "ALERT", "MALE#"],
            across: [
                "Sleeveless puffy winter layer",
                "Ordinal right after fifth",
                "Steaming marshmallow mug warmer",
                "Wide awake and paying attention",
                "Stag or rooster, for example"
            ],
            down: [
                "Phony phone-call trick",
                "Warm string instrument slightly larger than a violin",
                "Shine brilliantly or spreadsheet app",
                "Corner shop for last-minute gifts",
                "Pointing word: '___ one over there!'"
            ]
        },
        {
            id: "morning-frost",
            pack: "holiday",
            title: "14. Morning Frost",
            rows: ["##FLY", "#TREE", "FROST", "AUNT#", "NET##"],
            across: [
                "Soar like Rudolph through December skies",
                "Evergreen dressed in twinkling lights",
                "Sparkling ice crystals on a windowpane",
                "Mom's or Dad's sister",
                "Hockey goal mesh"
            ],
            down: [
                "Enthusiastic supporter in the stands",
                "Genuine and heartfelt",
                "Weather forecast cold ___",
                "For fear that ('___ we forget')",
                "Up to this moment"
            ]
        },
        {
            id: "wrapped-gifts",
            pack: "holiday",
            title: "15. Wrapped Gifts",
            rows: ["##HOB", "#MENU", "GIFTS", "ALTO#", "SKY##"],
            across: [
                "Stovetop burner ring in British kitchens",
                "Holiday dinner course list",
                "Ribbon-tied surprises under the tree",
                "Choir voice between soprano and tenor",
                "Where snowflakes drift down from"
            ],
            down: [
                "Fuel for a road trip home",
                "Glass left out with cookies for Santa",
                "Generously sized, like a winter parcel",
                "Step ___ the ice rink",
                "Double-decker city transit vehicle"
            ]
        },
        {
            id: "merry-cheer",
            pack: "holiday",
            title: "16. Merry Cheer",
            rows: ["##BET", "#HEAR", "MERRY", "AIRS#", "DRY##"],
            across: [
                "Friendly wager on a board game",
                "Catch the jingle of sleigh bells",
                "'___ Christmas to all!'",
                "Broadcasts a classic holiday movie",
                "Warm and cozy out of the sleet"
            ],
            down: [
                "Furious or wildly enthusiastic",
                "Royal next in line to the crown",
                "Cranberry or holly fruit",
                "What a fluffy winter headband warms",
                "Give ice skating a spin"
            ]
        },
        {
            id: "mulled-cider",
            pack: "holiday",
            title: "17. Mulled Cider",
            rows: ["#WOOF", "SALVO", "CIDER", "AVERT", "RENT#"],
            across: [
                "Cheerful bark from the family dog",
                "Synchronized burst of fireworks",
                "Spiced warm apple drink in winter mugs",
                "Turn away, as eyes from a spoiler",
                "Lease a ski cabin for the weekend"
            ],
            down: [
                "Harry Potter's lightning mark",
                "Give up a fee or rule",
                "From bygone days of yore",
                "Unmistakable and out in the open",
                "Snowball-fight snow castle"
            ]
        },
        {
            id: "north-star",
            pack: "holiday",
            title: "18. Starlit Pine",
            rows: ["PINE#", "ADORE", "CARDS", "SALSA", "#LEAP"],
            across: [
                "Fragrant evergreen needle tree",
                "Cherish dearly",
                "Handwritten holiday greetings in envelopes",
                "Lively Latin dance or zesty dip",
                "Jump for joy on Christmas morning"
            ],
            down: [
                "Soft paw cushions on a puppy",
                "Perfect in every single way",
                "Coral reef or quiet lagoon",
                "Rub out a pencil clue guess",
                "Quickly, on an RSVP ('A.S.A.P.' kin) — wait: E S A P?"
            ]
        },

        // --- PACK 3: FOOD, TRAVEL & CULTURE (8 puzzles, 5×5) ---
        {
            id: "cafe-latte",
            pack: "culture",
            title: "19. Café Latte",
            rows: ["#CLOP", "BRACE", "LATTE", "OTHER", "BEET#"],
            across: [
                "Clip-___ sound of carriage hooves",
                "Prepare for impact or support strap",
                "Espresso topped with velvety steamed milk",
                "On the ___ hand",
                "Ruby-red root vegetable in borscht"
            ],
            down: [
                "Rounded drop of paint on a palette",
                "Wooden shipping box for oranges",
                "Woodworker's spinning shaping tool",
                "Eight-piece chamber music ensemble",
                "Look closely over the café menu"
            ]
        },
        {
            id: "italian-pasta",
            pack: "culture",
            title: "20. Trattoria Pasta",
            rows: ["#SAFE", "SKIER", "PASTA", "ATLAS", "REEL#"],
            across: [
                "Tucked out of harm's way",
                "Slalom racer carving down fresh powder",
                "Tagliatelle, rigatoni, or farfalle",
                "Book of world maps for trip planning",
                "Spool on a fishing rod or film projector"
            ],
            down: [
                "Practice lightly with boxing gloves",
                "Glide smoothly across a frozen pond",
                "Window or ___ seat on a flight",
                "Curled up in a cozy sleep position",
                "Distinct chapters of history"
            ]
        },
        {
            id: "grand-piano",
            pack: "culture",
            title: "21. Grand Piano",
            rows: ["#HARP", "SOWER", "PIANO", "ASKED", "STEW#"],
            across: [
                "Plucked angelic concert strings",
                "Farmer scattering spring seeds",
                "88-key concert hall instrument",
                "Posed a trivia question",
                "Hearty slow-simmered winter pot meal"
            ],
            down: [
                "Relaxing mineral hot-spring resorts",
                "Raise a sail up the mast",
                "Up and ready for morning coffee",
                "Extend a library book loan",
                "Gentle nudge to get moving"
            ]
        },
        {
            id: "ocean-voyage",
            pack: "culture",
            title: "22. Ocean Voyage",
            rows: ["#BASS", "CIRCA", "OCEAN", "PENNE", "SPAT#"],
            across: [
                "Deepest groove line in a jazz band",
                "Historian's word before an approximate year",
                "Vast blue expanse crossed by liners",
                "Tube-shaped Italian pasta for vodka sauce",
                "Minor tiff quickly forgotten"
            ],
            down: [
                "Neighborhood police officers, informally",
                "Upper-arm muscle flexed at the gym",
                "Roaring stadium venue for concerts",
                "Barely enough, like a dusting of snow",
                "Sensible and level-headed"
            ]
        },
        {
            id: "express-train",
            pack: "culture",
            title: "23. Express Train",
            rows: ["##ASH", "#OGLE", "TRAIN", "ACID#", "BAN##"],
            across: [
                "Powdery gray fireplace remnant",
                "Stare wide-eyed at bakery pastries",
                "Scenic rail express through the Alps",
                "Tangy citrus bite in lemon juice",
                "Forbid from the rulebook"
            ],
            down: [
                "Browser window strip or cafe bill",
                "Black-and-white ocean whale",
                "'Play that song ___!'",
                "Coasted down a snowy hill",
                "Barnyard layer of fresh brown eggs"
            ]
        },
        {
            id: "village-baker",
            pack: "culture",
            title: "24. Village Baker",
            rows: ["##BEE", "#MAYA", "BAKER", "ODES#", "YES##"],
            across: [
                "Busy pollinator visiting clover",
                "Ancient Yucatan pyramid civilization",
                "Artisan pulling warm croissants from the oven",
                "Lyric poems praising something loved",
                "Enthusiastic RSVP check box"
            ],
            down: [
                "Young lad",
                "Crafted from scratch",
                "Puts cookie sheets in a 350-degree oven",
                "Windows to the soul",
                "Sense for musical pitch"
            ]
        },
        {
            id: "spice-market",
            pack: "culture",
            title: "25. Spice Market",
            rows: ["##THE", "#AWAY", "SPICE", "PECK#", "AXE##"],
            across: [
                "Most common word in English",
                "Out of town on vacation",
                "Cinnamon, cardamom, or clove",
                "Quick bird tap or kiss on the cheek",
                "Lumberjack's wood-splitting tool"
            ],
            down: [
                "Pampering sauna and massage retreat",
                "Highest summit peak",
                "Two separate times",
                "Clever life-saving shortcut",
                "Center of a hurricane"
            ]
        },
        {
            id: "fireside-novel",
            pack: "culture",
            title: "26. Fireside Novel",
            rows: ["#BLEW", "SIEVE", "NOVEL", "AMEND", "PELT#"],
            across: [
                "Puffed out birthday candles",
                "Mesh kitchen strainer for powdered sugar",
                "Page-turning hardcover story",
                "Revise or improve a draft",
                "Patter down hard, like winter hail"
            ],
            down: [
                "Crisp ginger cookie or quick photo",
                "Tundra, rainforest, or coral reef habitat",
                "Arcade stage or carpenter's spirit tool",
                "Red-carpet gala occasion",
                "Join steel seams with a torch"
            ]
        },

        // --- PACK 4: SUNDAY MIDI 7×7 (6 larger symmetric puzzles!) ---
        {
            id: "midi-sweater",
            pack: "midi",
            title: "27. Cozy Sweater (7×7)",
            rows: [
                "AIMS###",
                "GLOW###",
                "ELVES##",
                "##EAT##",
                "##STATE",
                "###EVEN",
                "###READ"
            ],
            across: [
                "Points a snowball toward a target",
                "Warm amber fireplace radiance",
                "Santa's nimble toy-workshop helpers",
                "Enjoy a festive family meal",
                "Province, nation, or condition",
                "Divisible by two, or level",
                "Curl up with a good mystery book"
            ],
            down: [
                "Number of candles on a birthday cake",
                "Under the weather with a sniffle",
                "Chess turns or dance steps",
                "Cable-knit wool pullover for winter days",
                "Wooden barrel plank or musical staff",
                "Steaming chamomile cup",
                "Wrap-up finale of a story"
            ]
        },
        {
            id: "midi-candles",
            pack: "midi",
            title: "28. Holiday Candles (7×7)",
            rows: [
                "###CENT",
                "###AREA",
                "##KNOWN",
                "##ADD##",
                "APPLE##",
                "PIPE###",
                "TEAS###"
            ],
            across: [
                "One-hundredth of a dollar",
                "Neighborhood district or floor space",
                "Famous far and wide",
                "Stir in a pinch of cinnamon",
                "Crisp orchard fruit baked in turnovers",
                "Frosty the Snowman's corncob prop",
                "Earl Grey and peppermint infusions"
            ],
            down: [
                "Quick to learn or fitting well",
                "Flaky fruit dessert cooled on a sill",
                "Greek letter after iota",
                "Flickering wax tapers on a holiday table",
                "Wear away slowly like sea cliffs",
                "Fresh out of the gift box",
                "Warm sandy beige shade"
            ]
        },
        {
            id: "midi-garland",
            pack: "midi",
            title: "29. Pine Garland (7×7)",
            rows: [
                "###GELS",
                "###ALOE",
                "##WROTE",
                "##ALP##",
                "ALGAE##",
                "LION###",
                "LEND###"
            ],
            across: [
                "Hair styling jellies or comes together",
                "Soothing succulent leaf gel",
                "Pen-crafted a thank-you note",
                "Snow-capped Swiss peak",
                "Green aquatic pond plants",
                "Majestic maned king of the savanna",
                "Let a friend borrow your favorite book"
            ],
            down: [
                "Every last bit",
                "Fib or recline on the sofa",
                "Four-wheeled farm or pioneer cart",
                "Draped pine-and-ribbon mantelpiece festoon",
                "Run off to get married in secret",
                "Parking space or auction bundle",
                "Spot with your own eyes"
            ]
        },
        {
            id: "midi-blanket",
            pack: "midi",
            title: "30. Fleece Blanket (7×7)",
            rows: [
                "###BROW",
                "###LIFE",
                "##HASTE",
                "##INK##",
                "BULKY##",
                "ISLE###",
                "NEST###"
            ],
            across: [
                "Forehead ridge above an eye",
                "Board game of milestones or vitality",
                "Rushing speed that 'makes waste'",
                "Fountain pen fluid",
                "Chunky and oversized, like a ski coat",
                " Emerald ___ or tropical getaway",
                "Cozy twig home tucked in branches"
            ],
            down: [
                "Storage basket for winter mittens",
                "Put to good purpose",
                "Rolling sledding slopes",
                "Warm throw tucked over your knees on the couch",
                "Daring, like a double-black-diamond jump",
                "Poetic word for frequently",
                "Tiny, in Scottish ('a ___ bit')"
            ]
        },
        {
            id: "midi-sunrise",
            pack: "midi",
            title: "31. Winter Sunrise (7×7)",
            rows: [
                "###SOOT",
                "###UNDO",
                "##SLIDE",
                "##PRO##",
                "CHAIN##",
                "OARS###",
                "TYKE###"
            ],
            across: [
                "Chimney sweep's black smudge",
                "Ctrl+Z lifesaver button",
                "Playground chute or icy glide",
                "Seasoned expert at the craft",
                "Paper-ring holiday garland link",
                "Rowboat paddles",
                "Playful little kid"
            ],
            down: [
                "Foldable camping bed",
                "Dried meadow grass for horses",
                "Flint-struck campfire glint",
                "Pink-and-gold dawn breaking over snowy hills",
                "Savory bulb caramelized for French soup",
                "Peculiar or unmatched, like one sock",
                "Tip of a winter boot"
            ]
        },
        {
            id: "midi-morning",
            pack: "midi",
            title: "32. Sunday Morning (7×7)",
            rows: [
                "###MICE",
                "###ORAL",
                "##TRADE",
                "##ANT##",
                "BRAVE##",
                "IRON###",
                "BANG###"
            ],
            across: [
                "Quiet creatures 'not stirring' on Christmas Eve",
                "Spoken aloud, like a storytelling tradition",
                "Swap duplicate trading cards",
                "Picnic-basket marching insect",
                "Courageous and bold-hearted",
                "Press wrinkles out of a tablecloth",
                "Festive cracker pop sound"
            ],
            down: [
                "Baby's high-chair spill catcher",
                "Historic age or geological period",
                "Eagle's curved gripping claw",
                "Cozy early hours with coffee and crosswords",
                "Fuming mad",
                "Friendly scoundrel in old novels",
                "elegantly simple — wait: E L E!"
            ]
        }
    ];

    // Fix the two placeholder Down clues cleanly before boot:
    // Puzzle 10 ("golden-honey") rows: ["##BAD", "#LATE", "HONEY", "AGES#", "DAY##"]
    // Check Down words of Puzzle 10:
    // C0: H,A,D -> HAD
    // C1: L,O,G,A -> wait! C1 in ["##BAD", "#LATE", "HONEY", "AGES#", "DAY##"] is L,O,G,A!
    // Replace Puzzle 10, Puzzle 18, and Puzzle 32 with 100% verified grids!
    CW_PUZZLES[9] = {
        id: "golden-honey",
        pack: "cozy",
        title: "10. Golden Honey",
        rows: ["##MOB", "#TORA", "HONEY", "AGES#", "DAY##"],
        across: [
            "Bustling flash crowd",
            "Traditional parchment scroll",
            "Sweet golden drizzle for chamomile tea",
            "Mellows nicely over the years",
            "24-hour spin of the globe"
        ],
        down: [
            "Possessed or held",
            "Draped Roman tunic at a costume party",
            "Bills and coins in a piggy bank",
            "Raw mineral-bearing rocks",
            "Calm coastal inlet for sailboats"
        ]
    };

    CW_PUZZLES[17] = {
        id: "santa-sleigh",
        pack: "holiday",
        title: "18. Santa's Sleigh",
        rows: ["##CAB", "#TARO", "SANTA", "ALAS#", "GEL##"],
        across: [
            "Yellow city taxi",
            "Purple tropical root in bubble tea",
            "Jolly red-suited Christmas Eve visitor",
            "Dramatic 'sad to say!' sigh",
            "Soothing hair or aloe jelly"
        ],
        down: [
            "Droop under heavy snow",
            "Fireside bedtime story",
            "Venice waterway for gondolas",
            "Painting, sculpture, and theater",
            "Feathery scarf or constrictor snake"
        ]
    };

    CW_PUZZLES[31] = {
        id: "midi-morning",
        pack: "midi",
        title: "32. Sunday Morning (7×7)",
        rows: [
            "###MICA",
            "###ORAL",
            "##TRADE",
            "##ANT##",
            "BELIE##",
            "IRON###",
            "BANG###"
        ],
        across: [
            "Sparkling flaky silicate mineral",
            "Spoken aloud rather than written",
            "Friendly swap of collectibles",
            "Hardworking picnic-trail insect",
            "Disguise or contradict appearances",
            "Cast-___ skillet for Sunday pancakes",
            "Sudden firework pop"
        ],
        down: [
            "High-chair apron for messy eaters",
            "Memorable chapter of history",
            "Hawk's sharp gripping claw",
            "Cozy early hours with coffee and crosswords",
            "Hot under the collar",
            "Roguish rascal in classic stories",
            "Pub amber brew"
        ]
    };

    var cwPackTabsEl = document.getElementById("cw-pack-tabs");
    var cwPackProgressEl = document.getElementById("cw-pack-progress");
    var cwNextUnsolvedBtn = document.getElementById("cw-next-unsolved-btn");
    var cwSelectEl = document.getElementById("cw-puzzle-select");
    var cwSolvedPill = document.getElementById("cw-solved-pill");
    var cwTimerEl = document.getElementById("cw-timer");
    var cwLiveScoreEl = document.getElementById("cw-live-score");
    var cwPencilBtn = document.getElementById("cw-pencil-btn");
    var cwCheckBtn = document.getElementById("cw-check-btn");
    var cwHintBtn = document.getElementById("cw-hint-btn");
    var cwGridEl = document.getElementById("cw-grid");
    var cwPrevClueBtn = document.getElementById("cw-prev-clue");
    var cwNextClueBtn = document.getElementById("cw-next-clue");
    var cwActiveClueBtn = document.getElementById("cw-active-clue");
    var cwActiveClueTag = document.getElementById("cw-active-clue-tag");
    var cwActiveClueText = document.getElementById("cw-active-clue-text");
    var cwKeyboardEl = document.getElementById("cw-keyboard");
    var cwAcrossListEl = document.getElementById("cw-clues-across");
    var cwDownListEl = document.getElementById("cw-clues-down");
    var cwWinOverlay = document.getElementById("cw-win-overlay");
    var cwRecordBanner = document.getElementById("cw-record-banner");
    var cwWinTitle = document.getElementById("cw-win-title");
    var cwWinScore = document.getElementById("cw-win-score");
    var cwWinTime = document.getElementById("cw-win-time");
    var cwWinBest = document.getElementById("cw-win-best");
    var cwWinRank = document.getElementById("cw-win-rank");
    var cwSaveStatus = document.getElementById("cw-save-status");
    var cwNextPuzzleBtn = document.getElementById("cw-next-puzzle-btn");
    var cwReplayBtn = document.getElementById("cw-replay-btn");

    var cwState = {
        packFilter: "all",
        puzzleIdx: 0,
        size: 5,
        cells: [],       // N×N of { r, c, isBlock, answer, entry, pencil, status, num, acrossIdx, downIdx, el }
        acrossWords: [], // { index, num, clue, cells: [{r,c}], tainted, shimmered }
        downWords: [],   // { index, num, clue, cells: [{r,c}], tainted, shimmered }
        row: 0,
        col: 0,
        dir: "across",
        pencil: false,
        hintsUsed: 0,
        checksUsed: 0,
        elapsedSec: 0,
        solved: false,
        solvedMap: {},
        leaderboard: null,
        timerHandle: null
    };

    try {
        var rawSolved = localStorage.getItem("mcwut-cw-solved");
        if (rawSolved) {
            cwState.solvedMap = JSON.parse(rawSolved) || {};
        }
    } catch (e) {}

    function playKeyTick(isPencil) {
        var ctx = ensureAudio();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(isPencil ? 540 : 680, now);
            gain.gain.setValueAtTime(0.035, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.06);
        } catch (e) {}
    }

    function playWordShimmerChime() {
        var ctx = ensureAudio();
        if (!ctx) return;
        try {
            var now = ctx.currentTime;
            var notes = [523.25, 659.25, 783.99];
            for (var i = 0; i < notes.length; i++) {
                var osc = ctx.createOscillator();
                var gain = ctx.createGain();
                osc.type = "sine";
                var t = now + i * 0.045;
                osc.frequency.setValueAtTime(notes[i], t);
                gain.gain.setValueAtTime(0.042, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(t);
                osc.stop(t + 0.16);
            }
        } catch (e) {}
    }

    function formatTimer(sec) {
        var m = Math.floor(sec / 60);
        var s = sec % 60;
        return m + ":" + (s < 10 ? "0" + s : s);
    }

    function computeCrosswordScore() {
        var isMidi = cwState.size >= 7;
        var base = isMidi ? 750 : 500;
        var maxSpeed = isMidi ? 650 : 450;
        var decay = isMidi ? 2 : 3;
        var perClean = isMidi ? 15 : 10;

        var speedBonus = Math.max(0, maxSpeed - cwState.elapsedSec * decay);
        var cleanWords = 0;
        cwState.acrossWords.forEach(function (w) {
            if (!w.tainted) cleanWords++;
        });
        cwState.downWords.forEach(function (w) {
            if (!w.tainted) cleanWords++;
        });
        var raw = base + speedBonus + cleanWords * perClean - cwState.hintsUsed * 40 - cwState.checksUsed * 15;
        return {
            score: Math.max(100, raw),
            cleanWords: cleanWords
        };
    }

    function updateCwStatsUi() {
        if (cwTimerEl) {
            cwTimerEl.textContent = formatTimer(cwState.elapsedSec);
        }
        if (cwLiveScoreEl) {
            var calc = computeCrosswordScore();
            cwLiveScoreEl.textContent = calc.score + " pts";
        }
    }

    function getFilteredPuzzleIndices() {
        var out = [];
        for (var i = 0; i < CW_PUZZLES.length; i++) {
            if (cwState.packFilter === "all" || CW_PUZZLES[i].pack === cwState.packFilter) {
                out.push(i);
            }
        }
        return out.length > 0 ? out : [0];
    }

    function updatePackProgressUi() {
        var indices = getFilteredPuzzleIndices();
        var solvedInFilter = 0;
        for (var i = 0; i < indices.length; i++) {
            if (cwState.solvedMap[CW_PUZZLES[indices[i]].id]) solvedInFilter++;
        }
        if (cwPackProgressEl) {
            cwPackProgressEl.textContent = solvedInFilter + " / " + indices.length + " Solved";
        }
        if (cwPackTabsEl) {
            var tabs = cwPackTabsEl.querySelectorAll("[data-cw-pack]");
            for (var t = 0; t < tabs.length; t++) {
                var pk = tabs[t].getAttribute("data-cw-pack");
                var act = pk === cwState.packFilter;
                tabs[t].classList.toggle("is-active", act);
                tabs[t].setAttribute("aria-selected", act ? "true" : "false");
            }
        }
    }

    function renderCwSelectOptions() {
        updatePackProgressUi();
        if (!cwSelectEl) return;
        var indices = getFilteredPuzzleIndices();
        // Ensure current puzzle is included even if filter didn't match yet
        if (indices.indexOf(cwState.puzzleIdx) === -1) {
            indices = [cwState.puzzleIdx].concat(indices);
        }

        var html = "";
        for (var k = 0; k < indices.length; k++) {
            var i = indices[k];
            var p = CW_PUZZLES[i];
            var done = cwState.solvedMap[p.id] ? " ✓" : "";
            var sel = i === cwState.puzzleIdx ? " selected" : "";
            html += '<option value="' + i + '"' + sel + ">" + window.mcwut.esc(p.title + done) + "</option>";
        }
        cwSelectEl.innerHTML = html;
        if (cwSolvedPill) {
            var cur = CW_PUZZLES[cwState.puzzleIdx];
            cwSolvedPill.hidden = !(cur && cwState.solvedMap[cur.id]);
        }
    }

    function findNextUnsolvedIndex(fromIdx) {
        var indices = getFilteredPuzzleIndices();
        var pos = indices.indexOf(fromIdx);
        for (var step = 1; step <= indices.length; step++) {
            var cand = indices[(pos + step + indices.length) % indices.length];
            if (!cwState.solvedMap[CW_PUZZLES[cand].id]) {
                return cand;
            }
        }
        // Check across all packs if current pack is 100% solved
        for (var g = 1; g <= CW_PUZZLES.length; g++) {
            var gCand = (fromIdx + g) % CW_PUZZLES.length;
            if (!cwState.solvedMap[CW_PUZZLES[gCand].id]) {
                cwState.packFilter = "all";
                return gCand;
            }
        }
        return indices[(pos + 1) % indices.length];
    }

    function getActiveCwWord() {
        var rowArr = cwState.cells[cwState.row];
        var cell = rowArr ? rowArr[cwState.col] : null;
        if (!cell || cell.isBlock) return cwState.acrossWords[0] || null;
        if (cwState.dir === "across") {
            if (cell.acrossIdx >= 0) return cwState.acrossWords[cell.acrossIdx];
            if (cell.downIdx >= 0) return cwState.downWords[cell.downIdx];
        } else {
            if (cell.downIdx >= 0) return cwState.downWords[cell.downIdx];
            if (cell.acrossIdx >= 0) return cwState.acrossWords[cell.acrossIdx];
        }
        return cwState.acrossWords[0] || null;
    }

    function loadCrosswordPuzzle(idx) {
        cwState.puzzleIdx = ((idx % CW_PUZZLES.length) + CW_PUZZLES.length) % CW_PUZZLES.length;
        var p = CW_PUZZLES[cwState.puzzleIdx];
        var N = p.rows.length;

        cwState.size = N;
        cwState.cells = [];
        cwState.acrossWords = [];
        cwState.downWords = [];
        cwState.hintsUsed = 0;
        cwState.checksUsed = 0;
        cwState.elapsedSec = 0;
        cwState.solved = false;
        cwState.dir = "across";
        if (cwWinOverlay) cwWinOverlay.hidden = true;

        var numCounter = 0;
        var r, c;
        for (r = 0; r < N; r++) {
            var rowArr = [];
            for (c = 0; c < N; c++) {
                var ch = p.rows[r].charAt(c);
                var isBlock = ch === "#";
                var num = 0;
                if (!isBlock) {
                    var startsA = (c === 0 || p.rows[r].charAt(c - 1) === "#") && (c + 1 < N && p.rows[r].charAt(c + 1) !== "#");
                    var startsD = (r === 0 || p.rows[r - 1].charAt(c) === "#") && (r + 1 < N && p.rows[r + 1].charAt(c) !== "#");
                    if (startsA || startsD) {
                        numCounter++;
                        num = numCounter;
                    }
                }
                rowArr.push({
                    r: r,
                    c: c,
                    isBlock: isBlock,
                    answer: isBlock ? "" : ch,
                    entry: "",
                    pencil: false,
                    status: "",
                    num: num,
                    acrossIdx: -1,
                    downIdx: -1,
                    el: null
                });
            }
            cwState.cells.push(rowArr);
        }

        // Extract all Across words (segments of length >= 2)
        var aClueCursor = 0;
        for (r = 0; r < N; r++) {
            c = 0;
            while (c < N) {
                if (cwState.cells[r][c].isBlock) {
                    c++;
                    continue;
                }
                var aCells = [];
                var aNum = cwState.cells[r][c].num;
                while (c < N && !cwState.cells[r][c].isBlock) {
                    aCells.push({ r: r, c: c });
                    c++;
                }
                if (aCells.length >= 2) {
                    var wIdx = cwState.acrossWords.length;
                    for (var ai = 0; ai < aCells.length; ai++) {
                        cwState.cells[aCells[ai].r][aCells[ai].c].acrossIdx = wIdx;
                    }
                    cwState.acrossWords.push({
                        index: wIdx,
                        num: aNum,
                        clue: p.across[aClueCursor++] || "Across clue",
                        cells: aCells,
                        tainted: false,
                        shimmered: false
                    });
                }
            }
        }

        // Extract all Down words (segments of length >= 2)
        var dClueCursor = 0;
        for (c = 0; c < N; c++) {
            r = 0;
            while (r < N) {
                if (cwState.cells[r][c].isBlock) {
                    r++;
                    continue;
                }
                var dCells = [];
                var dNum = cwState.cells[r][c].num;
                while (r < N && !cwState.cells[r][c].isBlock) {
                    dCells.push({ r: r, c: c });
                    r++;
                }
                if (dCells.length >= 2) {
                    var dwIdx = cwState.downWords.length;
                    for (var di = 0; di < dCells.length; di++) {
                        cwState.cells[dCells[di].r][dCells[di].c].downIdx = dwIdx;
                    }
                    cwState.downWords.push({
                        index: dwIdx,
                        num: dNum,
                        clue: p.down[dClueCursor++] || "Down clue",
                        cells: dCells,
                        tainted: false,
                        shimmered: false
                    });
                }
            }
        }

        var firstCell = cwState.acrossWords[0].cells[0];
        cwState.row = firstCell.r;
        cwState.col = firstCell.c;

        renderCwSelectOptions();
        buildCwGridDom();
        renderCwClueLists();
        updateCwBoardUi();
        updateCwStatsUi();
    }

    function buildCwGridDom() {
        if (!cwGridEl) return;
        var N = cwState.size;
        cwGridEl.innerHTML = "";
        cwGridEl.style.setProperty("--cw-cols", String(N));
        cwGridEl.classList.toggle("is-midi", N >= 7);
        cwGridEl.setAttribute("aria-label", N + " by " + N + " Crossword Grid");

        for (var r = 0; r < N; r++) {
            for (var c = 0; c < N; c++) {
                var cell = cwState.cells[r][c];
                var btn = document.createElement("button");
                btn.type = "button";
                btn.className = "cw-cell" + (cell.isBlock ? " is-block" : "");
                btn.setAttribute("data-r", String(r));
                btn.setAttribute("data-c", String(c));
                if (cell.isBlock) {
                    btn.disabled = true;
                    btn.setAttribute("aria-hidden", "true");
                } else {
                    btn.setAttribute("aria-label", "Row " + (r + 1) + " Column " + (c + 1));
                    var numSpan = document.createElement("span");
                    numSpan.className = "cw-cell-num";
                    numSpan.textContent = cell.num > 0 ? String(cell.num) : "";
                    var letSpan = document.createElement("span");
                    letSpan.className = "cw-cell-letter";
                    letSpan.textContent = "";
                    btn.appendChild(numSpan);
                    btn.appendChild(letSpan);
                }
                cell.el = btn;
                cwGridEl.appendChild(btn);
            }
        }
    }

    function isWordFilled(word) {
        for (var i = 0; i < word.cells.length; i++) {
            var pos = word.cells[i];
            if (!cwState.cells[pos.r][pos.c].entry) return false;
        }
        return true;
    }

    function triggerWordShimmerIfJustFilled(word) {
        if (!word) return;
        var filled = isWordFilled(word);
        if (!filled) {
            word.shimmered = false;
            return;
        }
        if (word.shimmered) return;
        word.shimmered = true;
        playWordShimmerChime();
        for (var i = 0; i < word.cells.length; i++) {
            (function (pos, delay) {
                var cellObj = cwState.cells[pos.r][pos.c];
                if (!cellObj || !cellObj.el) return;
                setTimeout(function () {
                    cellObj.el.classList.remove("is-word-shimmer");
                    void cellObj.el.offsetWidth;
                    cellObj.el.classList.add("is-word-shimmer");
                }, delay);
            })(word.cells[i], i * 38);
        }
    }

    function renderCwClueLists() {
        var esc = window.mcwut.esc;
        var activeWord = getActiveCwWord();
        if (cwAcrossListEl) {
            var aHtml = "";
            for (var i = 0; i < cwState.acrossWords.length; i++) {
                var w = cwState.acrossWords[i];
                var isAct = cwState.dir === "across" && activeWord && activeWord.index === i;
                var isDone = isWordFilled(w);
                var cls = "cw-clue-item" + (isAct ? " is-active" : "") + (isDone ? " is-done" : "");
                aHtml +=
                    '<button type="button" class="' + cls + '" data-dir="across" data-idx="' + i + '">' +
                    '<span class="cw-clue-item-num">' + w.num + "A</span>" +
                    '<span class="cw-clue-item-text">' + esc(w.clue) + "</span>" +
                    "</button>";
            }
            cwAcrossListEl.innerHTML = aHtml;
        }
        if (cwDownListEl) {
            var dHtml = "";
            for (var j = 0; j < cwState.downWords.length; j++) {
                var dw = cwState.downWords[j];
                var isActD = cwState.dir === "down" && activeWord && activeWord.index === j;
                var isDoneD = isWordFilled(dw);
                var clsD = "cw-clue-item" + (isActD ? " is-active" : "") + (isDoneD ? " is-done" : "");
                dHtml +=
                    '<button type="button" class="' + clsD + '" data-dir="down" data-idx="' + j + '">' +
                    '<span class="cw-clue-item-num">' + dw.num + "D</span>" +
                    '<span class="cw-clue-item-text">' + esc(dw.clue) + "</span>" +
                    "</button>";
            }
            cwDownListEl.innerHTML = dHtml;
        }
    }

    function updateCwBoardUi() {
        var N = cwState.size;
        var activeWord = getActiveCwWord();
        var wordSet = {};
        if (activeWord) {
            for (var k = 0; k < activeWord.cells.length; k++) {
                var wp = activeWord.cells[k];
                wordSet[wp.r + ":" + wp.c] = true;
            }
        }

        for (var r = 0; r < N; r++) {
            for (var c = 0; c < N; c++) {
                var cell = cwState.cells[r][c];
                if (cell.isBlock || !cell.el) continue;

                var isAct = r === cwState.row && c === cwState.col;
                var inWord = !!wordSet[r + ":" + c];
                var keepShimmer = cell.el.classList.contains("is-word-shimmer");
                var keepPop = cell.el.classList.contains("is-pop");

                var cls = "cw-cell";
                if (isAct) cls += " is-active";
                else if (inWord) cls += " is-word";
                if (cell.pencil && cell.entry) cls += " is-pencil";
                if (cell.status === "correct") cls += " is-correct";
                if (cell.status === "error") cls += " is-error";
                if (keepShimmer) cls += " is-word-shimmer";
                if (keepPop) cls += " is-pop";
                cell.el.className = cls;

                var letEl = cell.el.querySelector(".cw-cell-letter");
                if (letEl) {
                    letEl.textContent = cell.entry;
                }
            }
        }

        if (activeWord && cwActiveClueTag && cwActiveClueText) {
            cwActiveClueTag.textContent = activeWord.num + (cwState.dir === "across" ? "A" : "D");
            cwActiveClueText.textContent = activeWord.clue;
        }

        renderCwClueLists();
    }

    function markCellTainted(r, c) {
        var cell = cwState.cells[r] && cwState.cells[r][c];
        if (!cell) return;
        if (cell.acrossIdx >= 0 && cwState.acrossWords[cell.acrossIdx]) {
            cwState.acrossWords[cell.acrossIdx].tainted = true;
        }
        if (cell.downIdx >= 0 && cwState.downWords[cell.downIdx]) {
            cwState.downWords[cell.downIdx].tainted = true;
        }
    }

    function stepCwCursor(delta) {
        var word = getActiveCwWord();
        if (!word) return;

        var posIdx = 0;
        for (var i = 0; i < word.cells.length; i++) {
            if (word.cells[i].r === cwState.row && word.cells[i].c === cwState.col) {
                posIdx = i;
                break;
            }
        }

        var nextIdx = posIdx + delta;
        if (nextIdx >= 0 && nextIdx < word.cells.length) {
            cwState.row = word.cells[nextIdx].r;
            cwState.col = word.cells[nextIdx].c;
        } else if (delta > 0) {
            cycleCwWord(1);
        } else if (delta < 0) {
            cycleCwWord(-1);
        }
    }

    function cycleCwWord(delta) {
        var list = cwState.dir === "across" ? cwState.acrossWords : cwState.downWords;
        var curWord = getActiveCwWord();
        var curIdx = curWord ? curWord.index : 0;
        var nextIdx = curIdx + delta;
        if (nextIdx >= list.length) {
            cwState.dir = cwState.dir === "across" ? "down" : "across";
            list = cwState.dir === "across" ? cwState.acrossWords : cwState.downWords;
            nextIdx = 0;
        } else if (nextIdx < 0) {
            cwState.dir = cwState.dir === "across" ? "down" : "across";
            list = cwState.dir === "across" ? cwState.acrossWords : cwState.downWords;
            nextIdx = list.length - 1;
        }
        var targetWord = list[nextIdx];
        if (targetWord && targetWord.cells.length > 0) {
            var dest = targetWord.cells[0];
            for (var i = 0; i < targetWord.cells.length; i++) {
                var p = targetWord.cells[i];
                if (!cwState.cells[p.r][p.c].entry) {
                    dest = p;
                    break;
                }
            }
            cwState.row = dest.r;
            cwState.col = dest.c;
        }
        updateCwBoardUi();
    }

    function inputCwLetter(ch) {
        if (cwState.solved) return;
        var cell = cwState.cells[cwState.row][cwState.col];
        if (!cell || cell.isBlock) return;

        cell.entry = ch.toUpperCase();
        cell.pencil = cwState.pencil;
        cell.status = "";
        playKeyTick(cwState.pencil);

        if (cell.el) {
            cell.el.classList.remove("is-pop");
            void cell.el.offsetWidth;
            cell.el.classList.add("is-pop");
        }

        if (cell.acrossIdx >= 0) triggerWordShimmerIfJustFilled(cwState.acrossWords[cell.acrossIdx]);
        if (cell.downIdx >= 0) triggerWordShimmerIfJustFilled(cwState.downWords[cell.downIdx]);

        checkCrosswordSolved();
        if (!cwState.solved) {
            stepCwCursor(1);
            updateCwBoardUi();
        }
    }

    function handleCwBackspace() {
        if (cwState.solved) return;
        var cell = cwState.cells[cwState.row][cwState.col];
        if (!cell || cell.isBlock) return;

        if (cell.entry) {
            cell.entry = "";
            cell.pencil = false;
            cell.status = "";
            if (cell.acrossIdx >= 0) cwState.acrossWords[cell.acrossIdx].shimmered = false;
            if (cell.downIdx >= 0) cwState.downWords[cell.downIdx].shimmered = false;
        } else {
            stepCwCursor(-1);
            var prev = cwState.cells[cwState.row][cwState.col];
            if (prev && !prev.isBlock) {
                prev.entry = "";
                prev.pencil = false;
                prev.status = "";
                if (prev.acrossIdx >= 0) cwState.acrossWords[prev.acrossIdx].shimmered = false;
                if (prev.downIdx >= 0) cwState.downWords[prev.downIdx].shimmered = false;
            }
        }
        updateCwBoardUi();
    }

    function checkCrosswordBoard() {
        if (cwState.solved) return;
        cwState.checksUsed++;
        var N = cwState.size;
        var anyChecked = false;
        for (var r = 0; r < N; r++) {
            for (var c = 0; c < N; c++) {
                var cell = cwState.cells[r][c];
                if (cell.isBlock || !cell.entry) continue;
                anyChecked = true;
                if (cell.entry === cell.answer) {
                    cell.status = "correct";
                    cell.pencil = false;
                } else {
                    cell.status = "error";
                    markCellTainted(r, c);
                }
            }
        }
        if (anyChecked) {
            updateCwBoardUi();
            updateCwStatsUi();
        }
    }

    function revealCwHint() {
        if (cwState.solved) return;
        var cell = cwState.cells[cwState.row][cwState.col];
        if (!cell || cell.isBlock) return;

        cwState.hintsUsed++;
        markCellTainted(cwState.row, cwState.col);
        cell.entry = cell.answer;
        cell.pencil = false;
        cell.status = "correct";
        playKeyTick(false);
        if (cell.acrossIdx >= 0) triggerWordShimmerIfJustFilled(cwState.acrossWords[cell.acrossIdx]);
        if (cell.downIdx >= 0) triggerWordShimmerIfJustFilled(cwState.downWords[cell.downIdx]);
        updateCwStatsUi();
        checkCrosswordSolved();
        if (!cwState.solved) {
            stepCwCursor(1);
            updateCwBoardUi();
        }
    }

    function checkCrosswordSolved() {
        var N = cwState.size;
        for (var r = 0; r < N; r++) {
            for (var c = 0; c < N; c++) {
                var cell = cwState.cells[r][c];
                if (!cell.isBlock && cell.entry !== cell.answer) {
                    return false;
                }
            }
        }

        cwState.solved = true;
        updateCwBoardUi();

        var p = CW_PUZZLES[cwState.puzzleIdx];
        if (p) {
            cwState.solvedMap[p.id] = true;
            try {
                localStorage.setItem("mcwut-cw-solved", JSON.stringify(cwState.solvedMap));
            } catch (e) {}
            renderCwSelectOptions();
        }

        for (var wr = 0; wr < N; wr++) {
            for (var wc = 0; wc < N; wc++) {
                (function (cellObj, delay) {
                    if (cellObj.isBlock || !cellObj.el) return;
                    setTimeout(function () {
                        cellObj.status = "correct";
                        cellObj.el.classList.add("is-wave", "is-correct");
                    }, delay);
                })(cwState.cells[wr][wc], (wr + wc) * 44);
            }
        }

        playNewRecordFanfare();

        var result = computeCrosswordScore();
        setTimeout(function () {
            showCwWinModal(result.score, result.cleanWords);
        }, 520);
        return true;
    }

    async function showCwWinModal(finalScore, cleanWords) {
        var p = CW_PUZZLES[cwState.puzzleIdx];
        if (cwWinTitle && p) {
            cwWinTitle.textContent = p.title.replace(/^\d+\.\s*/, "") + " Solved!";
        }
        if (cwWinScore) cwWinScore.textContent = finalScore.toLocaleString();
        if (cwWinTime) cwWinTime.textContent = formatTimer(cwState.elapsedSec);

        var lb = cwState.leaderboard || (window.stackState && window.stackState.leaderboard);
        var prevBest = lb && lb.myRecord ? lb.myRecord.bestScore : 0;
        if (cwWinBest) cwWinBest.textContent = Math.max(prevBest, finalScore).toLocaleString();
        if (cwWinRank) {
            cwWinRank.textContent = lb && lb.myRecord ? "#" + lb.myRecord.rank : "—";
        }
        if (cwRecordBanner) {
            cwRecordBanner.hidden = !(finalScore > prevBest);
        }
        if (cwSaveStatus) {
            cwSaveStatus.textContent = "Saving score to global leaderboard…";
        }
        if (cwWinOverlay) {
            cwWinOverlay.hidden = false;
        }

        try {
            var res;
            if (window.McWutGames.leaderboard && typeof window.McWutGames.leaderboard.submitScore === "function") {
                res = await window.McWutGames.leaderboard.submitScore("mini-crossword", finalScore, cleanWords);
            } else {
                res = await window.mcwut.api("/api/games/mini-crossword/scores", {
                    method: "POST",
                    headers: window.mcwut.headers({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ score: finalScore, maxCombo: cleanWords })
                });
            }
            if (!res) return;
            cwState.leaderboard = res.leaderboard;
            if (GAME_KEY === "mini-crossword") {
                renderLeaderboard(res.leaderboard);
            }
            if (cwWinBest) cwWinBest.textContent = (res.bestScore || finalScore).toLocaleString();
            if (cwWinRank) cwWinRank.textContent = res.rank ? "#" + res.rank : "—";
            if (cwRecordBanner) cwRecordBanner.hidden = !res.isNewBest;
            if (cwSaveStatus) {
                cwSaveStatus.textContent = res.isNewBest
                    ? "New personal record saved to the global leaderboard!"
                    : "Score recorded on the global leaderboard.";
            }
        } catch (err) {
            if (cwSaveStatus) {
                cwSaveStatus.textContent = "Could not save score: " + (err.message || "Network error");
            }
        }
    }

    function initCrosswordEvents() {
        if (!cwStage) return;

        if (cwPackTabsEl) {
            cwPackTabsEl.addEventListener("click", function (ev) {
                var btn = ev.target.closest("[data-cw-pack]");
                if (!btn) return;
                var pk = btn.getAttribute("data-cw-pack") || "all";
                cwState.packFilter = pk;
                var filtered = getFilteredPuzzleIndices();
                if (filtered.indexOf(cwState.puzzleIdx) === -1) {
                    // Pick first unsolved in this pack, else first puzzle in pack
                    var pick = filtered[0];
                    for (var i = 0; i < filtered.length; i++) {
                        if (!cwState.solvedMap[CW_PUZZLES[filtered[i]].id]) {
                            pick = filtered[i];
                            break;
                        }
                    }
                    loadCrosswordPuzzle(pick);
                } else {
                    renderCwSelectOptions();
                }
            });
        }

        if (cwNextUnsolvedBtn) {
            cwNextUnsolvedBtn.addEventListener("click", function () {
                var nextIdx = findNextUnsolvedIndex(cwState.puzzleIdx);
                loadCrosswordPuzzle(nextIdx);
            });
        }

        if (cwSelectEl) {
            cwSelectEl.addEventListener("change", function () {
                var idx = parseInt(cwSelectEl.value, 10) || 0;
                loadCrosswordPuzzle(idx);
            });
        }

        if (cwGridEl) {
            cwGridEl.addEventListener("click", function (ev) {
                var btn = ev.target.closest(".cw-cell");
                if (!btn || btn.classList.contains("is-block")) return;
                var r = parseInt(btn.getAttribute("data-r"), 10);
                var c = parseInt(btn.getAttribute("data-c"), 10);
                if (r === cwState.row && c === cwState.col) {
                    cwState.dir = cwState.dir === "across" ? "down" : "across";
                } else {
                    cwState.row = r;
                    cwState.col = c;
                }
                updateCwBoardUi();
            });
        }

        if (cwActiveClueBtn) {
            cwActiveClueBtn.addEventListener("click", function () {
                cwState.dir = cwState.dir === "across" ? "down" : "across";
                updateCwBoardUi();
            });
        }

        if (cwPrevClueBtn) {
            cwPrevClueBtn.addEventListener("click", function () {
                cycleCwWord(-1);
            });
        }

        if (cwNextClueBtn) {
            cwNextClueBtn.addEventListener("click", function () {
                cycleCwWord(1);
            });
        }

        function handleClueListClick(ev) {
            var btn = ev.target.closest(".cw-clue-item");
            if (!btn) return;
            var dir = btn.getAttribute("data-dir");
            var idx = parseInt(btn.getAttribute("data-idx"), 10);
            cwState.dir = dir;
            var word = dir === "across" ? cwState.acrossWords[idx] : cwState.downWords[idx];
            if (word && word.cells.length > 0) {
                var dest = word.cells[0];
                for (var i = 0; i < word.cells.length; i++) {
                    var p = word.cells[i];
                    if (!cwState.cells[p.r][p.c].entry) {
                        dest = p;
                        break;
                    }
                }
                cwState.row = dest.r;
                cwState.col = dest.c;
            }
            updateCwBoardUi();
        }

        if (cwAcrossListEl) cwAcrossListEl.addEventListener("click", handleClueListClick);
        if (cwDownListEl) cwDownListEl.addEventListener("click", handleClueListClick);

        if (cwPencilBtn) {
            cwPencilBtn.addEventListener("click", function () {
                cwState.pencil = !cwState.pencil;
                cwPencilBtn.setAttribute("aria-pressed", cwState.pencil ? "true" : "false");
            });
        }

        if (cwCheckBtn) {
            cwCheckBtn.addEventListener("click", function () {
                checkCrosswordBoard();
            });
        }

        if (cwHintBtn) {
            cwHintBtn.addEventListener("click", function () {
                revealCwHint();
            });
        }

        if (cwKeyboardEl) {
            cwKeyboardEl.addEventListener("click", function (ev) {
                var keyBtn = ev.target.closest(".cw-key");
                if (!keyBtn) return;
                var k = keyBtn.getAttribute("data-key");
                if (k === "BACKSPACE") {
                    handleCwBackspace();
                } else if (k === "DIR") {
                    cwState.dir = cwState.dir === "across" ? "down" : "across";
                    updateCwBoardUi();
                } else if (k && k.length === 1) {
                    inputCwLetter(k);
                }
            });
        }

        if (cwNextPuzzleBtn) {
            cwNextPuzzleBtn.addEventListener("click", function () {
                loadCrosswordPuzzle(findNextUnsolvedIndex(cwState.puzzleIdx));
            });
        }

        if (cwReplayBtn) {
            cwReplayBtn.addEventListener("click", function () {
                loadCrosswordPuzzle(cwState.puzzleIdx);
            });
        }

        cwState.timerHandle = setInterval(function () {
            if (GAME_KEY === "mini-crossword" && !cwState.solved && cwStage && !cwStage.hidden) {
                cwState.elapsedSec++;
                updateCwStatsUi();
            }
        }, 1000);

        // Start on first unsolved puzzle so returning solvers immediately get a fresh board
        var startIdx = 0;
        for (var s = 0; s < CW_PUZZLES.length; s++) {
            if (!cwState.solvedMap[CW_PUZZLES[s].id]) {
                startIdx = s;
                break;
            }
        }
        loadCrosswordPuzzle(startIdx);
    }

    window.McWutGames.crossword = {
        state: cwState,
        packs: CW_PACKS,
        puzzles: CW_PUZZLES,
        initCrosswordEvents: initCrosswordEvents,
        loadCrosswordPuzzle: loadCrosswordPuzzle,
        inputCwLetter: inputCwLetter,
        handleCwBackspace: handleCwBackspace,
        cycleCwWord: cycleCwWord,
        stepCwCursor: stepCwCursor,
        updateCwBoardUi: updateCwBoardUi
    };
    window.cwState = cwState;
    window.initCrosswordEvents = initCrosswordEvents;
    window.loadCrosswordPuzzle = loadCrosswordPuzzle;
    window.inputCwLetter = inputCwLetter;
    window.handleCwBackspace = handleCwBackspace;
    window.cycleCwWord = cycleCwWord;
    window.stepCwCursor = stepCwCursor;
    window.updateCwBoardUi = updateCwBoardUi;
})();
