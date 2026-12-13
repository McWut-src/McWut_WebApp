# NOVA ROYALE · Wild Frontier

A self-contained browser battle royale with a squad-based roguelite expedition, solo playlists, and an unlimited practice range. Built with React, TypeScript, Vite, Canvas 2D, and optional WebGL effects. All art, audio synthesis, fonts, and terrain materials are local. Wingmates and rivals are AI; no online account or server is needed.

## Squad Expedition

**Eight trios. Six districts. One evolving fireteam.** The combat arenas are 4,400 × 2,800 world units, four times the original area. The firing range remains its original size. The maps have new outposts, connecting roads, real cover, and additional loot. A clearance-aware navigation grid helps wingmates follow players around cover.

1. **Prepare.** Pick the leader in Operatives, select two specialists in **Manage squad**, and set an insertion sector in **Explore map**. Allies are available independently of playable-leader unlocks.
2. **Draft.** Choose one of three randomized origin mutations. Drafting freezes the simulation. Each run starts with one optional redraw.
3. **Explore and fight.** Squad eliminations earn 26 Flux, a first visit to another district earns 15, and capturing a relay earns 38 and refills living allies' shields. Survival also earns Flux. Remain inside a relay's radius for 1.4 seconds to capture it; each pays once.
4. **Evolve.** Earn further three-way drafts. Nine regular mutations are split between Assault, Guardian, and Synapse. Each affects the entire squad. Two traits in a family activate its resonance bonus. A run can have six regular mutations plus its apex.
5. **Ascend.** At the last three squads or storm phase five, choose an apex: **Orbital Cascade**, **Phoenix Pact**, or **Neural Tempest**. These give repeated orbital strikes, a full-squad rally and personal second lives, or recurring chain lightning, respectively.
6. **Debrief.** Review the final build, squad contributions, discoveries, and next archive milestone. Powers reset on the next drop; completed-run discoveries stay. Four and eight unique discoveries unlock a second and third redraw for later expeditions.

### Fireteam roles

- **Vyper:** rapid-fire SMG flanker.
- **Ghost:** long-range precision rail support.
- **Nova:** heals nearby allies for 8 HP every 8 seconds.
- **Brute:** armored, higher-health shotgun heavy.

Squadmates cannot hit one another with bullets, grenades, or mutation effects. Each member can be downed and revived once per run; stay close for 2.25 seconds before the 16-second bleedout. Wingmates attempt rescues. A downed leader can crawl. If the leader is lost while a wingmate survives, control transfers to a surviving operative. Last squad standing wins.

### Optional threat progression

A win at **Pathfinder** unlocks **Veteran**: +18% enemy health, +15% incoming enemy damage, faster storm, and 1.2× run XP. A Veteran win unlocks **Nightmare**: +35% enemy health and damage, a faster storm, and 1.4× XP. Choose unlocked tiers in Mission briefing; difficulty never increases automatically.

## Other modes

**Solo Survival** and **Zone Rush** use the expanded field without squad or draft mechanics. Zone Rush starts you with an SMG and accelerates the storm. The **Firing range**, available beside the playlist heading and from the Armory, supports all five weapons, moving targets and accuracy tracking. Training awards no career progression.

## Controls

| Input               | Action                                                        |
| ------------------- | ------------------------------------------------------------- |
| WASD / arrows       | Move; crawl when downed                                       |
| Mouse / left click  | Aim / fire                                                    |
| Space / Shift       | Dash                                                          |
| G / Q / right click | Throw a frag                                                  |
| R                   | Reload; tap again during the green window for a perfect cycle |
| V                   | Switch close / spread squad formation                         |
| M                   | Open the tactical atlas and mark a rally point                |
| 1–3 during a draft  | Choose a mutation                                             |
| 1–5 in training     | Switch test weapon                                            |
| Escape              | Pause, resume, or close a dialog                              |

Touch devices have a movement stick, assisted aim, fire, frag, dash, reload, formation, and map controls. A perfect cycle grants three stabilized shots. Dash invulnerability, health and shield pickups, supply drops, barrel chains, active powerups, and five individually voiced weapons remain available.

## Persistence and presentation

Settings, operatives, purchased mods, credits, career statistics, squad composition, mutation discoveries, the most recent squad debrief, and unlocked threat levels persist on this device. Existing profiles are migrated without discarding prior progress. Abandoned runs and training sessions do not grant completion rewards.

The lobby includes original cinematic squad artwork, illustrated playlist environments, a topographic atlas and mutation relic renders. For material attribution, see `public/materials/credits.txt`; local fonts include their OFL licenses. Turn off cinematic effects in Settings or the pause menu for the 2D fallback.

## Development

- `npm run dev` — local development server
- `npx tsc --noEmit` — strict type checks
- `node scripts/verify-game.mjs` — training, handling, reloads, explosions, and ten solo/blitz matches
- `node scripts/verify-expedition.mjs` — squads, drafts, relays, revives, apex powers, and twelve complete expeditions
- `node scripts/verify-evolution.mjs` — effect-level mutation, synergy, transfer, and threat-scale checks
- `npm run build` — production output in `dist/`
- `npm run preview` — serve the production build
