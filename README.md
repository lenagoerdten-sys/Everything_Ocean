# Everything Ocean v6.5 — Smooth Sailing

A calmer, more predictable version of Everything Ocean. This ZIP contains the complete static GitHub Pages app and preserves all existing tools (Fitness & spinning, Study Hub, Budget, Food, Pantry, Shopping, Thailand planning, Brain Dump, Calm Waters, daily check-in and journal, etc.). No personal records are included in this ZIP.

## What's different

1. **Minimal Today:** a smaller pufferfish/ocean header, Focus / Gentle / Rest mode, a single next action and a daily journal shortcut. The remaining customizable cards are under **Explore your day**; advanced show/hide and card order controls stay under **Customize your Today screen**. No extra floating Brain Dump launcher.
2. **One speech-and-typing editor:** To Do now opens Brain Dump with “To Do” selected. The same text area accepts keyboard typing or browser speech transcription. You can edit the text, set an optional due date and save. Newly added undated tasks are visible immediately under All tasks. Existing detailed task editing remains available.
3. **One check-in:** mood and a blank journal field appear first. **Add details** expands energy, stress, sleep, check-in notes and reflection prompts. **Change date** is separate. Journal drafts are saved locally; all values are included in Full Backup.
4. **Clear navigation:** five fixed mobile tabs (Today, Plan, Brain Dump, You, More). Related pages display a consistent **Back to Plan / You / Food & home / More** link. The browser's address and per-tab last page help resume interrupted navigation. A Brain Dump draft is preserved within the tab while you move between pages; it is cleared when saved.
5. **Ocean enjoyment without overload:** subtle pufferfish / wave design and gentle completion feedback. “Reduce motion” and “Extra-quiet colours” remain available in Today customization. System reduced-motion settings are respected.

The underlying saved data model and localStorage key remain unchanged, so Full Backups from earlier versions remain compatible. Older journal/check-in fields are preserved. No automatic syncing or cloud storage was added.

## Install to GitHub Pages

1. In your existing running app, export a **Full Backup**, preferably **Encrypted Full Backup** if it contains sensitive records.
2. Download and extract **Everything_Ocean_v6.5_GitHub_Update.zip**.
3. Replace the files **at the root of your existing GitHub Pages repository** with the extracted contents. Upload the extracted files, **not the ZIP file itself**.
4. Commit the changes. Let GitHub Pages deploy. Refresh your existing Pages URL; if the installed app still shows v6.4, close/reopen or refresh again after the service worker updates.
5. Check Today, To Do → Write or record, Brain Dump, Daily check-in and journal, Fitness and Settings. Do not discard a backup until the new version works on your own devices.

For a separate test that doesn't touch your live app, open **Everything_Ocean_v6.5_Interactive_Preview.html**. Browser `file://` or sandbox previews may not support microphone recognition. Test speech on your HTTPS GitHub Pages site.

## Privacy and limitations

- Journals, mood, tasks and other records are saved locally in browser storage. No account or cloud synchronization is added. Browser storage is not a substitute for external backup.
- **Browser speech recognition may send audio to your browser's transcription provider.** It requires explicit consent. Typing does not require microphone processing. Everything Ocean doesn't store audio.
- Full Backup exports stored application records and preferences, but not separately opened study PDF files or Google Calendar records. Ordinary JSON backup files are not encrypted. Encrypted Full Backup protects the exported file, **not records stored in the browser**.
- A successful backup preparation request doesn't prove your device saved the file to Downloads; check that the file exists.
- Browser simulations tested at 360, 390, 416 and 1400 CSS px. The real Fold outer-screen microphone, keyboard, app installation and 14-inch laptop rendering still need checking on the respective devices.

## App files

Static site with `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest` and images. Do not rename the app storage key `everything-private-browser-v1` when updating an existing site.
