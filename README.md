# Everything Ocean v6.2 — Adaptive Calm

A calmer, capacity-aware update to the existing Everything Ocean app. **This is an update of v6.1, not a replacement.** All original pages, data sections, pufferfish app icon, trainer workout plan, spinning, Study Hub, Budget, Thailand goal, Food & home, notes, Google Calendar links and legacy backup format are retained.

## What's new

- **Today: Focus / Gentle / Rest.** Three optional modes change what the main page shows, not task deadlines or stored records. Focus puts one next step first. Gentle offers manageable, non-punitive micro-ideas. Rest hides task counts and most productivity cards, prioritizing comfort.
- **One Capture.** Open **Plan → Capture anything**, the Quick Add menu, or Today. Type or dictate and choose Brain Dump, To Do, Shopping, Notes, Daily journal or Study Hub. Tasks captured here start undated so there are no surprise deadlines; edit them in To Do to add a date. Existing To Do-specific voice capture still offers date review.
- **Calm Waters preferences.** Mark exercises helpful or “not for me”, hide skipped exercises, and show them again if you change your mind. No breathwork is mandatory.
- **Gentle numbers.** Mood/journal trends, overdue warnings and Home statistics can be shown or hidden separately. Reduce motion or choose quieter colours from **Today → Make this space yours** or **More → Data & settings**. Choices are stored locally and included in Full Backup.
- **Task initiation.** Dive In now offers an optional two-minute ease-in timer as well as the original 5- and 25-minute choices.
- **Optional body-rhythms context.** Check-ins can include optional free-text context about sensory load, transitions, stress or other rhythms. Nothing is required or inferred.
- **Encrypted Full Backup.** Data & settings → **Encrypted backup** uses PBKDF2-SHA256 (310,000 iterations, random salt) and AES-256-GCM (random nonce) entirely in the browser. The encrypted JSON can be restored with its password using the same file picker and normal review-and-confirm restore flow. Keep the password safely; it cannot be recovered. The standard Full Backup remains available as a plain JSON export.
- **Ocean styling.** A visible calm ocean backdrop, smiling realistic pufferfish, readable navigation and responsive phone/laptop layouts.

## How to update GitHub Pages

1. **Export a Full Backup from your currently running app BEFORE replacing anything.** Keep a copy outside the browser. Check the file actually downloaded and is not empty.
2. Download and unzip `Everything_Ocean_v6.2_GitHub_Update.zip`.
3. Upload the extracted **contents** (not the ZIP itself) to the root of the existing GitHub Pages repository and commit them. Preserve the current repository, GitHub Pages URL and branch.
4. Reload the GitHub Pages site, and if an older interface persists, close/reopen the installed web app or refresh again to allow the service worker to update. Do not erase browser data.
5. Verify your To Do, Journal, Fitness, Budget and new preferences. Test a small Full Backup and an optional restore only after saving another safety copy.

The app uses the **same localStorage key** `everything-private-browser-v1`. It doesn't automatically erase or reset existing data. Older backups missing the v6.2 UI or comfort preferences preserve preferences already on the device; restoring a normal backup otherwise **replaces** records rather than merging them. Separate devices **do not** synchronize.

## Privacy and limitations

- No account, cloud sync or automatic personal-data uploads were added.
- **Unencrypted device storage:** Although saved records stay in local browser storage by default, they are **not encrypted at rest** (apart from individually protected notes). Someone with access to your unlocked browser profile may read Journal, Mood, Comfort Toolkit and other records. Display preferences are not a security lock.
- **Backup protection:** Only the optional Encrypted Full Backup file is password-protected. The ordinary Full Backup/quick export produces **unencrypted JSON**. Protect those files appropriately.
- **Voice capture:** v6.1's working `SpeechRecognition` / `webkitSpeechRecognition` fallback is preserved. The browser speech route may send audio to the browser's transcription provider; the app asks for your permission each time. On-device transcription requires browser support and is not guaranteed on all Android phones. The phone keyboard microphone is a separate service with its own settings.
- Optional product barcode lookup and some external service links may send requests when explicitly used. Calendar appointments remain in Google Calendar and are **not included** in the backup. Study Reader PDF file bytes are also not included in the backup.
- The app's self-care features are general wellness support, not a replacement for professional care or trauma therapy. No mandatory mood tracking, streaks, pressure or diagnosis labels are introduced.
- The ZIP is a local-first static website. Serve it using HTTPS (GitHub Pages), particularly for Web Crypto and microphone access.

## Tests completed (simulation only)

- JavaScript syntax and ZIP file contents validated.
- Browser simulations at 360 px, 390 px, 416 px and 1400 px cover/desktop widths; 18 app pages inspected for runtime errors and horizontal overflow.
- Mode switching, task and journal capture, Study routing, Calm Waters ratings and local preference persistence.
- Full Backup export includes new data; simulated legacy Full Backup restore preserves existing new preferences.
- PBKDF2/AES-GCM encrypted backup round-trip for tasks, journal and account test records; wrong-password and modified-file rejection.
- **Not tested on your actual Galaxy Z Fold8**; browser speech with a physical microphone and encrypted file restore should be confirmed on your phone after deploying over HTTPS.

Keep your v6.1 ZIP and a separate personal backup until you are happy with the new version.
