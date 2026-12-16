# Everything Ocean v6.7 — Direct Access Dashboard

This is the complete static GitHub Pages app. It retains the existing functional areas, local-first data model, trainer workout plan, journal dictation and browser speech-to-text.

## What's changed

- **Six direct tabs on mobile, and six main links in the laptop sidebar:** Today, Dashboard, To Do, Brain Dump, Notes and Shopping. They have readable labels and stay fixed at the bottom on phone screens.
- **Today and You are no longer competing navigation areas.** Today remains the short, optional Focus/Gentle/Rest landing page. Dashboard is the single hub for all wellbeing, study, Fitness, food, financial and other tools.
- **Dashboard is directly accessible:** everyday shortcuts plus grouped links to Check-in & Journal, Calm Waters, Hobbies, Fitness, Study, Calendar, Food & Home, Budget, Thailand, Settings and other sections. Old detailed stats, water, macros and recent note/task views remain under “Detailed stats & trackers”, initially collapsed when the app has no data.
- **To Do, Notes and Shopping are all one tap away.** Brain Dump still supports microphone dictation or immediate typing into the same editable text field.
- Existing bookmarked hash routes to #you, #plan, #more, #day and #glance now open Dashboard instead, avoiding duplicate areas.
- The full day check-in and journal, mood tracking, Calm Waters, hobbies, trainer workout plan, spinning, Study Hub, Budget, Shopping, Meal Planner, Notes, Thailand and backup tools are retained.

## Installation

1. If you've entered any data in the live app, export a **Full Backup** from the live app first (prefer **Encrypted Full Backup** for private data).
2. Extract this ZIP, then upload the **files inside** to the root of your existing GitHub Pages repository. Do not upload the ZIP as a single file.
3. Commit the changes. Open the same GitHub Pages URL, refresh/reopen after the service worker has updated, and verify Today, Dashboard, To Do, Notes, Shopping and Brain Dump.
4. Check the existing records and confirm a new Full Backup can be exported. Do not delete the older backup until you've tested on your phone and laptop.

## Privacy and limits

- No cloud sync or personal-data account has been added. Records stay in local browser storage until you manually export or transfer a backup.
- Browser dictation is optional and may send speech audio to the browser provider after you explicitly consent; Everything Ocean doesn't retain audio recordings. Typing doesn't require speech processing.
- Encrypted Full Backup protects the exported file, **not** the local browser database. Normal JSON backups are unencrypted. Google Calendar and externally opened study PDFs are not captured in Full Backup.
- Restoring a Full Backup replaces, not merges, saved records. Device/browser storage is separate between your phone and laptop.
- At 360/390/416/1400 CSS px, browser simulations checked mobile bottom tabs, desktop sidebar, secondary tools, journal saving, local data export and absence of page-level horizontal overflow. Actual physical-device microphone and system layout still need user testing.

## Files

`index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, README and ocean icons/images. The local storage key is unchanged: `everything-private-browser-v1`.
