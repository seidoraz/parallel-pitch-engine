# Handoff: running Parallel Pitch (@parallelpitchtv)

Channel ID: UCW4wsF0qAp_A409jD9h7raQ. Owner: seidoraz (writes in Russian; channel content is English).

## Standing mandate
- 2 Shorts per day, 17:00 and 23:00 Istanbul (UTC+03:00). Topics: see `docs/WEEK-PLAN.md`; check the "already on the channel" list so topics never repeat.
- Reply to every comment as the channel. Write pinned-comment texts for each Short; the owner pins them himself.
- Goal: monetization. Quality like Ricks Clips, but not hours per Short.
- **Never publish or schedule a video the owner has not approved.** A draft is not approval. (Publishing the first Messi version without approval made him angry.)

## Secrets (never in code, memory or chat)
- ElevenLabs key: `~/.secrets/eleven.env` (text-to-speech permission only).
- YouTube Data API key: `~/.secrets/youtube.env`.
- Image-generation keys (if ever used) go into GitHub repo secrets.

## Making a Short
1. Write `shorts/<Id>.json` (story spec, see `.claude/skills/parallel-pitch/SKILL.md` step 3). Topics: `docs/WEEK-PLAN.md`.
2. `npm run short -- <Id>` prints the plan; add `lines` per beat to match the shots; run it again.
   It makes the voiceover (`tools/vo/voice.py`, ElevenLabs key in `~/.secrets/eleven.env`), timings, our own
   music (`scripts/music.mjs`), SFX (automatic), QA and the contact sheet; unchanged steps are cached.
3. Look at `out/<Id>-sheet.jpg`. `--preview` renders 540p, `--final` renders 1080p and masters to -14 LUFS (`out/<Id>.mp4`).
4. Silence check: no pauses longer than 0.35 s.
Old sandbox scripts `tools/pp/vo2.py`, `vo3.py`, `bed.py`, `timeline.ts` are superseded by the steps above.

## Uploading (vidIQ MCP)
1. Put the mp4 on an orphan branch of the `parallel-pitch-tv` repo (`v/<name>.mp4`), push with `git -c push.negotiate=true push`, check the raw GitHub URL returns 206.
2. `vidiq_video_upload(url)`.
3. `vidiq_social_post_draft_create`: YOUTUBE, platformAccountId = channel ID, privacyStatus public, publishAt with `+03:00`, categoryId 17.
4. `vidiq_social_post_publish` only after the owner approves. Before publishing, call `vidiq_social_post_draft_get` and confirm `scheduledFor` is set (it was once null, which would publish at once).
5. `vidiq_social_post_status`. Free plan: 3 uploads/day, quota resets 08:00 UTC.

## Comments
Read with Windsor (`get_data`, connector youtube, fields comment_id/comment_author/comment_text/comment_published_at/comment_reply_count; trial shows only the last 30 days). Reply with `execute_action` reply_to_comment, account 118844. Only reply to comments with reply count 0.

## Engine notes
- Sandbox has no Google Fonts. Local Lilita One woff2 lacks "Ć": `fontSafe` strips accents.
- Actor `turn` is body yaw = turn × 55° (1.64 shows the back).
- Rejected styles: code-drawn faces, chibi rig, AI-generated images (look cheap). Keep the 2.5D SVG rig.
- Next work: `docs/ENGINE-ROADMAP.md`.

## Retention rules (from channel stats, Dec 2026)
Shorts stall at 1-2k views even with 65-80% "stayed to watch": the feed wants >90-100% average viewed and reactions.
- 15-22 s total (`npm run short` warns above 22 s).
- First second is action or a face (cold-open strike, split, headline); static stadium/crowd openers are picked last.
- Last line is NOT "comment below": end on a bold claim that runs straight into the first line (the loop tail
  whips back to shot 1). Put the question in the pinned comment instead.
- Topic types that work: "the moment that changed history" (R9 fit 1998: 2.1k in 2 h, 78% stayed) beat repeated
  transfer/stay topics (Messi stays 2021: stalled at 1.1k, 70%).

## Pipeline checks and tools (Dec 2026)
- Music loops: `scripts/music.mjs` composes 1.2 s past the end and folds it onto the start, so the restart is seamless.
- QA warns on: SLOW_SHOT (> 3.2 s, or > 2.4 s with nothing moving), TOO_LONG (> 22 s), CTA_ENDING (last line is
  "comment below"/"tell me"), NO_LOOP. Last line should lead into the first ("And it all comes down to one question:").
- Facts: each spec needs `"sources": {"<stat label>": "...url", "realHeadline": "...url"}`; `npm run short` warns
  about every stat without one. Alt-timeline numbers cite the REAL baseline they change.
- Render on GitHub: Actions -> "Render Short" -> id + final/preview; mp4 comes back as an artifact
  (needs `ELEVENLABS_API_KEY` secret only for new voices).
- Results: after a Short has data, `node scripts/result.mjs <Id> --views N --stayed P --avp P --hours H --url U`
  appends to `docs/results.csv` with its beat signature. Prefer the hooks/turns/endings of the best rows.

## Context first (owner feedback 2 Dec: "nothing is explained, feels random")
Every Short must make clear in the first 3-6 s WHAT match, WHEN, WHO played, before the twist.
- Spec fields: `event` ("1998 WORLD CUP FINAL"), `teams` (["BRAZIL","FRANCE"]), `score` (codes/colours),
  `scoreBefore`, `clock`. The engine then adds a TV score bug (teams, score, minute, competition) to match
  shots and a context card on the first setup shot.
- First voice line names the event and year ("1998 World Cup final. Ronaldo's mystery fit."); QA warns NO_CONTEXT.
- Prefer the real-event hook (headlineReal) or a clock hook for "moment" stories; the twist comes second.

## Channel signature structure (owner, 2 Dec — the old stickman Shorts worked like this; use it for every Short)
1. EVENT: the real match, date, teams (context).
2. WHAT HAPPENED: the real outcome.
3. "Now... a Parallel Pitch." + channel logo sting (rewind/whoosh) — the brand moment, never skip it.
4. ALTERNATE HISTORY: the twist and its consequences.
5. LOOP: last line runs into the first line. No subscribe call for now.
The story engine's beats must follow this order (real event → real outcome → logo → alt → loop).

## Sandbox render bug (Dec 2026, Chrome for Testing 158)
With --concurrency=2 some frames come out as a 2x5 tiled mosaic of the frame. Render with --concurrency=1
(stills are fine). Check a few frames of every final before uploading.

## Format switch (owner, 10 Dec): back to the "Ronaldo to Barça" format
Views fell with the signature (event → outcome → brand) Shorts. New Shorts copy src/episodes/ronaldo-barca-2003.ts:
flyover with "WHAT IF..." + question line → rival reaction → locker room with a teammate → big match goal
(goalSequence) → crowd/celebration → trophyLift → statReveal (3 alt stats) → question ("So tell me...").
Megastars, alt career paths, ~12 lines, 25-28 s, voice via tools/vo/voice.py, render --concurrency=1.
