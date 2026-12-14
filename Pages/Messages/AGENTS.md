# Area: Messages (`/messages`)

Load this before touching anything under `Pages/Messages/`, `Controllers/MessagesController.cs`, or `wwwroot/js/messages.js`. Rules unique to this area; shared rules are in `docs/AGENT.md`.

## What it is
A private note between two members. **New** picks another member; the same pair always opens the same conversation; a person cannot message themselves; only the two of them can read it. An admin does not get a view of other people's messages.

## Behavior rules
- Text stored as written, up to 2000 characters. The page draws it with safe DOM text nodes and turns `http(s)://`, `/s/…`, and `/files#…` into clickable anchors.
- Conversation search filters threads by member or preview. The list shows the other person's name + profile color; a missing name uses the part of their email before `@`; a missing color is navy `#0b1f3a`.
- Unread is a count on that row and on the Messages menu item. Opening the thread marks messages you can see as read. It polls every few seconds while open — not on other pages. The menu count is read when a signed-in page loads (which already uses the DB).

## Stickers & Categories
- **Drawer structure:** Scrollable tabs (`Recent` via `localStorage` key `mcwut-recent-stickers`, `Saved` backed by `UserSavedStickers` capped at `40` per member, `Create` AI studio, plus 4 static packs `memes`, `quebec`, `street`, `vibes` across all 84 SVGs in `wwwroot/img/stickers/`) plus cross-pack search (`#sticker-search`). Never remove or rename the 84 static SVGs (`games-meme-merge.js` depends on 10 of them).
- **6 AI themes (single source of truth):** `StickerGeneratorRules.Themes` defines 6 themes (`comic-pop`, `cyber-neon`, `pixel-16bit`, `kawaii-chibi`, `street-graffiti`, `vinyl-3d`) rendered dynamically in `Pages/Messages/Index.cshtml`. Do not duplicate theme lists in Razor or JS, and keep `ProfileThemes` isolated. `street-graffiti` (**Graffiti Tag**) is a 1-word (`14`-char max) graffiti typography sticker mode (`MaxWordsForTheme` / `MaxCharsForTheme`).
- **Preview before saving:** `POST /api/messages/stickers/preview` caches an in-memory SVG draft (`draftId`, 15 min TTL) with zero DB/Blob writes. `POST /api/messages/stickers` (`{ draftId, saveToTray }`) commits the chat asset (`Send` leaves `saveToTray: false`; `Send & Save` sets `saveToTray: true`).
- **Chat bubble star & non-destructive unsave:** Sticker bubbles render a `⭐` toggle (`POST /api/messages/stickers/saved`, `DELETE /api/messages/stickers/saved/{slug}`). Unsaving only deletes the `UserSavedStickers` row — never soft-delete `StoredFiles` so old chat messages never break. Keep `messages-stickers.js` loaded before `messages.js`.

## Endpoints / files
`GET /api/messages` lists conversations; `POST /api/messages` opens one (`userId`); `GET /api/messages/{id}` reads the latest 200 with `?before=`/`?after=`; `POST /api/messages/{id}` sends; `POST /api/messages/{id}/read` marks read through a message id.
- Sticker endpoints: `GET /api/messages/stickers/themes`, `GET /api/messages/stickers` (`{ saved, maxSaved }`), `POST /api/messages/stickers/preview`, `POST /api/messages/stickers`, `POST /api/messages/stickers/saved`, `DELETE /api/messages/stickers/saved/{slug}`, `GET /api/messages/stickers/{id}.svg`, legacy `DELETE /api/messages/stickers/{id}` (non-destructive unsave).
- SQLite cannot `ORDER BY` a `DateTimeOffset`; sort the conversation list and `UserSavedStickers` after load. Message order uses a number, `Sequence`.
- Rules are `DirectMessageRules` and `StickerGeneratorRules`; services are `DirectMessageService` and `StickerLibraryService`, all in `src/FamilyVault.Files`. See `docs/AGENT.md`.
- Modals (`#message-doodle-modal` and `#message-files-modal`) must mount at top-level under `document.body` to ensure Bootstrap's `.modal-backdrop` stays behind the dialog and never blocks drawing/interaction.
