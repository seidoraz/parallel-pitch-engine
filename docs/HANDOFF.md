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
1. Add cast and an episode in `src/episodes/` (shots: set, actors, camera, ui, fx, say, transition, macros in `src/engine/macros.ts`). Use `docs/WEEK-PLAN.md` for topics.
2. Voiceover: write `tools/pp/<Id>.vo.json` = `{id, lines[], speed, tail}`. `tools/pp/vo2.py` makes one continuous ElevenLabs take with timestamps (eleven_v4, stability 0.55, style 0.3). `tools/pp/vo3.py` shortens only the gaps between lines (keep 0.22 s) and writes `src/episodes/vo/<id>.json` + `public/vo/<id>.mp3`. Never cut per-shot clips: it made audible micro-pauses.
3. `tools/pp/timeline.ts` (bundle with esbuild to `timeline.cjs`) prints shot durations; wrap shots with `withLoop(retime(shots, VO.durs))` from `src/engine/retime.ts` and set `say` from `VO.lines`.
4. Music/SFX bed: `tools/pp/bed.py` writes `public/music/<id>.mp3` (needs the 2d-video audio module, `music.render_score` and `sfx.make`, which are outside this repo).
5. QA: `node scripts/qa.mjs <Episode>`; contact sheet `node scripts/contact-sheet.mjs <Episode> --per-shot 1 --scale 0.2`.
6. Render: `npx remotion render src/index.ts <Ep> out/<Ep>.mp4 --browser-executable=/usr/bin/google-chrome --concurrency=2` (~10–13 min per 28 s Short). Background renders die when a session ends: wait or poll.
7. Silence check: no pauses longer than 0.35 s.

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
