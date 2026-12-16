# Everything Ocean v5.9 — Daily journal & Voice To Do

A local-first, static Progressive Web App (PWA) for your Galaxy Z Fold and Lenovo. No accounts or server are required for its core features. This build merges the **GitHub `Everything-main.zip`** baseline with the **Fitness v5.6 ZIP** and adds the realistic smiling pufferfish icon, activities, Calm Waters, and mood/sleep tracking.

## New in v5.9

- **Daily journal:** dated entries with optional title, free writing, what helped, and what you may need tomorrow. Browse and edit past entries; one per date. Drafts auto-save to the same local data object and are included in Full Backup. Journal text is not encrypted.
- **Voice To Do:** on the To Do page, tap **Dictate task**, speak, review the transcription, then **Add to To Do**. SpeechRecognition is browser-dependent; the text field and keyboard microphone remain usable if recognition is unavailable or denied. Audio is not stored by Everything, although browser speech services may process it remotely.
- **Navigation:** Journal appears in the sidebar, More, Home and Quick Add; Voice To Do is accessible from To Do and Quick Add.
- **Backup compatibility:** journal, drafts and new tasks are included in Full Backup. Restoring v5.7 data that lacks journal records preserves existing journal entries and drafts on the destination device. A restore still replaces other sections according to the selected backup type.

## What is included

- **Everything features retained:** At a Glance, To Do, Dive In low-energy mode, Brain Dump and voice capture (if browser supports it), Study Hub, Thailand goal, Google Calendar shortcut, Dive Break, Budget, accounts, notes and protected notes, Events, Meals, Pantry, Shopping, Nutrition and Food Log.
- **Fitness:** original 11-exercise trainer starter plan (editable), manual strength workout tracking with save/resume, spinning logs, prior-session comparison, 8-entry exercise progress charts, spinning duration history, and a repeat-last-workout shortcut. Exercises are **never auto-marked complete**.
- **Pufferfish:** user-selected realistic, smiling, non-inflated pufferfish PNG converted to PWA app icons and used in the app chrome and At a Glance.
- **Activities & hobbies:** suggestions filtered by energy/capacity, available time, and where you are (including the tram); personal hobbies; optional activity logs and how they felt; modest feedback-based sorting of suggestions.
- **Calm Waters:** six self-guided, stop-anytime grounding, meditation, breathing, tension-release, orienting and sleep wind-down flows. No audio, timer, diagnosis, PTSD label or therapy service is claimed.
- **Mood & sleep:** optional daily check-in with mood, energy, stress, hours slept, and notes; 14-entry history and simple descriptive summaries; no streaks or pressure.
- **Privacy and safer restore:** Fitness and wellbeing records are included in Full Backup and Export Data JSON. Importing an older backup without these sections preserves existing local entries in those sections rather than erasing them. The restore review shows before/after counts. Settings offers a persistent-storage request when supported.

## Update on GitHub Pages

1. **Before replacing code**, on the version already running on your phone, go to **Data & settings → Export Full Backup**. Open your Downloads/My Files folder and confirm the `Everything_FULL_BACKUP_...PRIVATE.json` file exists. Keep a second private copy on your laptop. The backup JSON is not fully encrypted.
2. Download and extract `Everything_Ocean_v5.9_GitHub_Update.zip`.
3. In the same GitHub repository that currently hosts the app, replace the site files with the **contents of the ZIP**, not the ZIP itself. Upload the files to the **repository root** (same directory as `index.html`). Commit. Do **not** upload private `.json` files, personal `.xlsm` files or workbook exports.
4. Wait until GitHub Pages publishes the commit, then reload the app. An installed PWA may retain the old code until you reopen or reload it; if needed, close and relaunch it. Do not clear your browser's site storage to update the app.
5. Verify the Fitness screen, the pufferfish icon, Activities, Mood & sleep, and Settings. Confirm your existing tasks and account balances still appear.

The storage key stays `everything-private-browser-v1`, and the GitHub Pages website address must remain the same to see local data already stored for that origin. Browser storage is per-device and per-browser: the app does **not** sync data across your phone and laptop. A Full Backup restore **replaces records** rather than merging independently changed devices. Always export a fresh safety backup from the receiving device before restoring.

## How to try without touching the real app

Open the separately provided `Everything_Ocean_v5.9_Interactive_Preview.html` in a browser. It embeds the app code and assets so you can inspect the design without updating GitHub. It is a **separate local preview**, not connected to the data stored at your GitHub Pages address. You should still treat anything entered in any local preview as private, and not rely on preview-browser storage for durable records.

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

Plain `HTML`, `CSS` and `JavaScript`, no build step or dependencies. The service worker cache was bumped to `everything-app-v5-9-0-private` so existing installed PWAs can fetch the updated assets. The core local storage key and backup `format: "everything-all"` version 1 remain compatible with the prior release. This ZIP contains no real user entries or private backups.


## v5.9 — private comfort & journal update

- Calm Waters includes a "What do I need right now?" selector with four paths and a private editable comfort toolkit.
- Daily Journal includes descriptive, local-only insights drawn from journal, mood, sleep and activities.
- To Do detects basic English/German words like tomorrow/morgen or weekdays, suggests a due date, and lets you review/edit before adding.
- Voice transcription in Brain Dump and To Do is **blocked unless the browser confirms fully on-device recognition** via the processLocally API; cloud-recognition fallback is disabled. Keyboard microphone dictation is a separate platform service and may still send audio externally: use typing if unsure.
- No account, sync service, telemetry or cloud-storage feature was added. Data stays in existing localStorage and exported unencrypted local JSON backups. Existing optional external links / integrations from prior versions are not altered.
- When restoring a pre-v5.9 backup without a comfort toolkit, the current toolkit is preserved. Never upload your private backup to your public GitHub repo.
