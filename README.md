# Everything Ocean v6.1 — restored browser dictation with informed consent + five-area navigation

This version is built directly on v6.0 (itself based on v5.9). The entire data object and storage key `everything-private-browser-v1` are unchanged. Old Full Backup JSON files remain structurally compatible. No account, telemetry, or cloud synchronization is added. Optional browser speech recognition may send microphone audio to the browser provider, but only with explicit user consent each time.

## What's new
- Five intuitive mobile tabs: **Today / Plan / You / Food / More**. All original pages (including their `#...` URLs and features) remain.
- A shorter **Today** page with your single next step, quick task capture, check-in and a compact overview. Less-used budget/fitness/food/Thailand statistics are under **More of your overview**.
- Three grouped hubs: **Plan** (tasks, study, calendar, notes and Brain Dump), **You** (Calm Waters, mood, journal, activities, fitness), and **Food** (meals, pantry, shopping, nutrition, logging). **More** holds Budget, Thailand, settings and an expandable directory.
- A condensed Quick Add menu with the less-used actions in an expandable section.
- Speech-to-text now explains the Android compatibility limitation and offers a focused keyboard input fallback, rather than looking like a broken mic button. A user-clicked **Download local speech pack** option only appears if the browser explicitly offers on-device installation. Browser-backed speech runs only after a separate explicit choice acknowledging possible online audio processing.
- Speech language options English (US/UK) and German, when locally supported. Device keyboards are managed by Android: their microphone privacy cannot be guaranteed by Everything. Using the keyboard mic is the user's choice after checking device settings.

## How to install
1. **Export a Full Backup from the existing GitHub Pages app first**. Verify the downloaded private JSON exists and keep a separate copy. Don't upload the JSON to GitHub.
2. Extract the ZIP and upload **the extracted files**, including `index.html`, `app.js`, `styles.css`, icons and `sw.js`, to the same repository path as your current GitHub Pages site.
3. Commit and reload the same URL. For installed PWAs, fully close/reopen after deployment. **Do not delete site data**.
4. Verify your saved tasks, journal, Fitness history, accounts, Thailand and comfort toolkit. A Full Backup is a *replacement* restore, not a merge, across devices.

## Speech: v6.1 restoration and privacy
The original GitHub version relied on `window.SpeechRecognition || window.webkitSpeechRecognition` without requiring `SpeechRecognition.available({processLocally:true})`. v5.9 and v6.0 unintentionally disabled this working method on many Android phones. v6.1 restores that recognition path for BOTH Brain Dump and To Do, including live interim words, with a privacy choice dialog BEFORE invoking the browser microphone service. The original browser speech method may transmit microphone audio to the browser's recognition provider, including on Android. Pressing the mic alone does not start recognition; choose `Use browser speech (may use internet)` separately every time. The app does not record audio or send your stored entries or backups to a server. On-device recognition remains optional if `available()` / `install()` is supported. Plain typing is always supported. Check Android microphone permission and use HTTPS GitHub Pages, not a local file URL, for actual recognition.

This is a UI / code test. Actual audio transcription must be verified on your phone because browser microphone / speech services are not simulated reliably. No local personal data are bundled in this update.

## Backup and limits
Full Backup exports the locally stored state including v5.9 sections and all existing records. PDFs opened transiently in Study Reader, content stored only in another app and Google Calendar's own events are not embedded. Backup JSON is not fully encrypted; treat it as sensitive. No live phone/laptop synchronization.

## Trainer targets — starting points, not completed workouts

| Exercise | Starting target |
| --- | --- |
| Climbmill | 10 min |
| Machine Supported Pull Ups Neutral Grip | 4 × 5 · 37 kg machine setting |
| Cable Row Close | 4 × 5 · 50 kg |
| Kettlebell Shoulder Press | 3 × 5 · 12 kg |
| Push Ups Close | 2 × 12 |
| Machine Chest Press | 4 × 5 · 18 kg |
| Barbell Squats | 1 × 20 · 20 kg |
| Machine Leg Press | 4 × 5 · 112 kg |
| Wall Sit | 3 min |
| Plate Loaded Hip Thrusts | 4 × 5 · 60 kg |
| Plate Loaded Crunch Seated | 4 × 5 · 10 kg |

For machine-assisted pull-ups, the 37 kg is a **machine setting**, not necessarily the weight lifted. Tracking is manual, with no connection to gym software. If an exercise is edited or removed, previously logged sessions remain in history.

## Limitations and privacy

- No cloud sync, calendar read/write sync, notifications, AI recommendations, Bluetooth fitness data, Garmin sync, or automatic session imports. Google Calendar remains the external source for appointments.
- Calm Waters is a collection of optional general self-regulation and rest exercises, not medical treatment. Stop any exercise that feels uncomfortable.
- Mood notes, activity logs, workouts and most records are stored locally in the browser and included in **unencrypted exported JSON**; individual password-locked notes may have separate encryption. Keep your backups off public GitHub and protect the devices on which you enter information.
- Site data can be removed by your browser or by clearing site storage. A persistent-storage grant reduces automatic eviction but does not replace verified external backups.

## Technical notes

Plain `HTML`, `CSS` and `JavaScript`, no build step or dependencies. The service worker cache was bumped to `everything-app-v6-1-0-voice` so existing installed PWAs can fetch the updated assets. The core local storage key and backup `format: "everything-all"` version 1 remain compatible with the prior release. This ZIP contains no real user entries or private backups.


## v5.9 — private comfort & journal update

- Calm Waters includes a "What do I need right now?" selector with four paths and a private editable comfort toolkit.
- Daily Journal includes descriptive, local-only insights drawn from journal, mood, sleep and activities.
- To Do detects basic English/German words like tomorrow/morgen or weekdays, suggests a due date, and lets you review/edit before adding.
- Voice transcription in Brain Dump and To Do supports both confirmed on-device processing where offered and optional browser-backed transcription after a separate explicit consent action. Browser-backed dictation may send audio externally, so use on-device speech or typing if that is unacceptable. Keyboard microphone dictation is a separate platform service and may also send audio externally.
- No account, sync service, telemetry or cloud-storage feature was added. Data stays in existing localStorage and exported unencrypted local JSON backups. Existing optional external links / integrations from prior versions are not altered.
- When restoring a pre-v5.9 backup without a comfort toolkit, the current toolkit is preserved. Never upload your private backup to your public GitHub repo.

## v6.1 update notes
- Reinstates the same `SpeechRecognition`/`webkitSpeechRecognition` approach as the original uploaded `Everything-main.zip`, but only after a clear consent tap because some browser services process speech online.
- Preserves local-first storage key `everything-private-browser-v1`, data structures, Full Backup compatibility, navigation, Fitness, Daily Journal, Calm Waters and all other features.
- Service worker cache and asset URL versions are bumped so installed Android apps can load the new code after GitHub Pages redeployment.
- To protect privacy, the app always asks again for browser-backed speech and never automatically falls back to it.
