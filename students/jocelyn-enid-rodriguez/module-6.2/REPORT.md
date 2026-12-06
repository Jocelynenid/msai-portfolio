https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev/students/jocelyn-enid-rodriguez/

# MAI 500 · Module 6 · Activity 6.2 — Jocelyn Enid Rodriguez

**Level:** Advanced · **Branch:** `student/jocelyn-enid-rodriguez` · **Pull Request:** [#185](https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185) · **Commits:** `72afc8f` (video, Range support) and the commit that adds this report · **Cloudflare version:** `1d0f397d` (free plan)

The 6.1 report stays in `../REPORT.md`; this one covers only Activity 6.2. My phone screenshot is `phone.png` in this folder.

## What is published

My 32-second clip is the first thing on my portfolio page. It has `controls`, `playsinline`, `preload="metadata"` and a poster image, and it never starts by itself. English subtitles are on by default and Spanish is the second track. When the clip ends, the page reloads the player, so it shows the poster again, stays paused and keeps the subtitle language the visitor chose. The clip is 6.6 MB, its height is limited to 480 px, and a short line under it describes it. These last two were added after deployment `ef91b96c` (where the video measured 483 px tall on wide screens and had no caption line) and are live since version `1d0f397d`.

`phone.png` is a real screenshot from my own Android phone (Chrome) on the published page, with the Spanish subtitles active.

## The skill: `video-clipper`

The source is versioned in my student folder, `.claude/skills/video-clipper/`, so my pull request does not add files to the shared repository root. The installed copy lives in `~/.claude/skills/video-clipper/` with its own `.venv`: Python 3.11.9, faster-whisper 1.2.1, `av` 15.1.0 (`av<16`) and imageio-ffmpeg 0.8.2, which bundles FFmpeg. Claude Code recognizes it as `/video-clipper`. Every script writes to an `output/` folder next to the input video, and never modifies the input: `output_path()` refuses the input path or any path outside `output/`, and the scripts compare the SHA-256 of the input before and after.

| Script | What it does |
|---|---|
| `common.py` | `find_ffmpeg()` (env variable, PATH, then the bundled binary), `run_ffmpeg(args)`, probing, protected output paths, UTF-8 console output, time formats |
| `transcribe.py VIDEO` | faster-whisper `base` on CPU with int8 and word timestamps → `.txt`, `.srt`, `.words.json`; `--prompt` for names |
| `cut.py VIDEO START END [--vertical]` | cuts a fragment; `--vertical` crops to 1080×1920; `--fade-out` fades the image to black |
| `silence.py VIDEO --threshold 35 --min-silence 0.6` | finds pauses with FFmpeg `silencedetect` and removes them; copies the streams if nothing is removed |
| `captions.py VIDEO WORDS.json` | burned-in captions, 3 words at a time, bold white text with a dark outline (implemented and tested, not used in my clip) |
| `blur.py VIDEO --x --y --w --h [--start --end]` | blurs a rectangle, optionally only between two times (implemented and tested; no area needed blurring) |
| `subtitles.py VIDEO` | separate WebVTT files: transcription if missing, subtitles in the language Whisper detects (`.en.vtt` for English speech, `.es.vtt` for Spanish), the second language from a reviewed translation with the same timings, and a check; also `build`, `translate` and `check` one by one |

`SKILL.md` documents the commands, the Windows and macOS virtual environment, the order of execution, the protection of the originals and where results go. For bilingual subtitles it tells Claude to translate the template into the second language line by line (one line per cue, so every cue keeps its timing), show it to the user for review, and only then build the second file. The script itself never machine-translates.

## Fragment

I transcribed the whole 59-second original video first. I chose **13.50 → 45.34 s** of the original: my passion, my belief about AI, the vision of EduAI Impact and my mission. These are complete sentences that start and end in natural pauses, and they match the quote already on my page. The final clip is **31.84 s**: H.264 1280×720 at 25 fps, AAC audio, `+faststart`, no burned-in subtitles, encoded once from the original.

After watching it, I asked for one change: the last frame froze on an unflattering expression. The cut now ends in the room silence after the last word, and `cut.py --fade-out 0.40` fades only the image to black. The speech and its timing did not change.

## Silences

`silence.py --threshold 35 --min-silence 0.6` found **no pause** to remove: the pauses in this speech last 0.32–0.57 s, all shorter than 0.6 s. The script reports this and copies the streams without re-encoding, so the length and quality stay the same. As a separate experiment (not used), `--min-silence 0.5` removed 0.716 s in two places, but the pauses between sentences became shorter than the pauses inside them, and the rhythm sounded less natural. I kept 0.6.

## Bilingual subtitles

`subtitles.py` groups the words of the approved transcription into 7 cues of at most two lines of 42 characters, breaking at sentence ends, pauses and commas. `--linger 0.5` keeps each cue on screen up to half a second longer, never closer than 0.08 s to the next cue. `my_clip.es.vtt` copies the exact timings of `my_clip.en.vtt`, and `subtitles.py check` confirms identical timings, no overlaps and no cue past the end of the video. Running `subtitles.py my_clip.mp4` on a copy of the clip, with the approved transcription and translation, reproduces both files byte for byte.

Reading speed (characters per second): English 13.0–15.8. Spanish 13.4–18.9; cues 2, 5 and 7 are between 17.7 and 18.9, above the usual 17 for Spanish. I kept the approved wording because all cues stay under 20 and the visitor can pause the video. On phones the subtitles are drawn at 12–14 px instead of the browser's 9 px.

## Manual review of the translation

Claude proposed a Spanish line for each cue. I reviewed every line and changed three:

| Cue | English | Proposed | My final version | Why |
|---|---|---|---|---|
| 2 | should empower people | empoderar a las personas | potenciar a las personas | more natural in Spanish |
| 6 | human expertise | la experiencia humana | el conocimiento humano | "expertise" means specialized knowledge, not experience |
| 7 | meaningful change | un cambio significativo | cambios significativos | style |

I also checked the names: Whisper first heard "Jocelyn Init Rodriguez" and "edu AI impact". `--prompt "Jocelyn Enid Rodriguez. EduAI Impact."` fixed "EduAI Impact"; my name is not in the clip.

## Real errors and how they were fixed

1. **Users could not seek through the video on Cloudflare.** On the published page the progress bar always jumped back to 0. *Cause:* Workers Static Assets ignore the HTTP `Range` header: they answer `200` with the whole file and no `Accept-Ranges` (documented in "Static Assets, billing and limitations"). There is no setting to enable it, and Safari needs range requests for video. GitHub Pages answers `206` correctly. *Fix:* the one Cloudflare recommends. `run_worker_first` now sends only `/students/jocelyn-enid-rodriguez/my_clip.mp4` to the Worker, and `server/video-range.js` answers `206` with `Content-Range`, `416` when the range starts after the end, and `200` for anything else. My own tests also caught a bug in my first version (`bytes=6631366-` returned 200 instead of 416), which I fixed before publishing.
2. **A repeated transcription did not match the approved one.** I regenerated the clip with one encode fewer (same speech) and transcribed it again with the same model and settings. The new transcription dropped two commas ("leadership, and" became "leadership and" twice) and shifted the times of 21 words, most by 0.02 s or less and two by up to 0.46 s. With that punctuation, cues 4 and 5 broke at different places, which would have misaligned the approved translation. *Fix:* the subtitles come from the approved transcription, whose timeline matches the final clip to the millisecond (I checked the acoustic pauses). `subtitles.py VIDEO` reuses an existing `words.json` unless `--retranscribe` is given, and `SKILL.md` explains why.
3. **The fade did not reach black.** The last frame kept about 17 % of the image, because the encoder produced 795 frames, not 796, and the fade ended at the theoretical end. *Fix:* `cut.py` ends the fade two frames before the end; the last frame is now pure black.

## Tests

- **HTTP in production:** 40 of 40, covering `200`, `206` (ranges `0-99`, `0-`, middle, suffix and an end past the file), `416`, multiple or invalid ranges, `If-Range`, `HEAD` and `POST`, with the exact bytes, `Content-Range`, `Content-Length`, `Accept-Ranges` and `Content-Type: video/mp4`.
- **Browser (Chromium, production):** seekable 0–31.84 s; seeks to 20, 3 and 29 s land correctly with the right cue; both tracks have 7 cues; at the end the poster returns, paused, with the chosen language.
- **Layout (Chromium, local Wrangler server):** at 1440, 1280, 900, 768, 375 and 320 px the video is at most 480 px tall (853×480 on wide screens), the caption sits under it, and there is no horizontal scrolling.
- **Real phone:** my Android phone in Chrome, `phone.png`.
- **Skill:** 33 of 33 regression tests with synthetic media. `subtitles.py VIDEO` on copies of the clip: with the approved files it reproduces both VTT files byte for byte; without a transcription it transcribes, Whisper detects English and it writes `.en.vtt` and asks for the Spanish translation. The Spanish branch (`.es.vtt` first, English as the second language, identical timings) was tested only with a **simulated** Spanish transcript (my approved Spanish lines placed on the clip's timings), not with a Spanish recording, so Whisper's language detection on Spanish audio was not tested.
- **Module 6.1 regression:** 156 of 156. Contact form and chat validation still answer `422`/`405` in production. 25 private paths (`worker.js`, `server/`, `knowledge/`, `finances/`, `.claude/`, `CONTEXT.md`, path tricks) return 404.
- **Originals:** `portfolio_original.mp4` has the same SHA-256 as before Activity 6.2 started.

## Limitations and pending checks

- **No physical test on Safari or an iPhone.** For Safari I only simulated its request pattern (a `bytes=0-1` probe, then ranges), which returned the correct `206` responses.
- **Portfolio assistant (Activity 6.1).** On December 6 the chat answered "Something went wrong": the Worker logged that Gemini did not respond within its 15-second timeout. The previous Worker version, without the video, failed the same way when tested through its preview URL, which is evidence against a regression caused by the 6.2 deployment. Requests sent without a key or with a fake key were rejected by Google in under 0.1 s, so a configuration error would be expected to fail quickly rather than time out, but this does not rule it out. Google's status page showed no incident; free-tier requests use capacity that can be shed under load. The exact cause of the timeout is not confirmed. I have not changed the chat; it needs a new test.
- The Worker reads the whole 6.6 MB file for each range request: fine for a 32-second clip, not for long videos.
- Three Spanish cues are slightly above 17 characters per second.
- The class site (GitHub Pages) shows the video only after the pull request is merged.
- Processing outputs and test logs are kept outside the repository.
