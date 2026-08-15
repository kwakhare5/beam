# Beam — Product Requirements

These are the current agreed goals, not a claim that all features are implemented or verified. Beam is a local-first Windows 11 utility with a floating pill and compact panel for search, calendar, files, clipboard, music and timers. Its website explains the product and provides a sample-data demo; there is no mobile app.
## Approved redesign requirements (in progress)
- Retain the existing light token palette, Inter and Plus Jakarta Sans; use orange with restraint and blue for functional emphasis ([DESIGN.md](DESIGN.md)).
- Evaluate labelled navigation against the icon rail for discoverability, accessibility, and compactness. Remember the last selected view across launches; specify how contextual entry points and an unavailable or invalid saved view behave.
- Clipboard and downloads monitoring must each require an explicit opt-in for every user, including existing users after upgrade. An unset choice must not start monitoring. Explain what each monitors and provide controls to change the choice.
- Preserve existing history, downloads-related data, settings, and other user data during the transition. Disabling monitoring must not silently erase stored data; offer explicit privacy choices for retention, clearing, and clipboard exclusions as applicable, with confirmation before destructive actions.
- Complete the documented features in dependency order and distinguish implemented, partial, and planned behavior using verification rather than assumptions. Website demos must label sample data and avoid presenting planned or simulated integrations as live.

## Agreed experience and flows
- Idle pill opens the last screen, remembered across restarts, with Today on first launch. An active alert, music or file state opens the relevant view. `Alt+Space` opens search over the last screen; dismissing search returns there.
- Today is a fixed, compact overview. Search groups results and makes each action clear, works with a keyboard, and does not store query history by default. Temporary filters reset after restart.
- Calendar prioritizes upcoming events and Join, supports multiple accounts and offline cached events, and hides meeting titles on the pill by default. Show one alert at a time; expire ended meeting alerts. Travel estimates require explicit setup and external-service disclosure.
- Timers survive sleep and restart. Beam does not promise notifications while it is closed.
- Shelf stores references, not copies. Clearing it never deletes originals; missing items remain visible for recovery or removal. Files layout adapts to available space.
- Clipboard supports clear Paste and Copy actions, preserves pinned clips by default when clearing, and lets users pause monitoring without deleting history. A failed paste leaves the item copied when possible and explains recovery.
- Windows media controls work without Spotify sign-in for compatible sessions. Spotify connection is optional and Premium requirements are explained.
- First launch is short and skippable; monitoring requires separate opt-ins. Empty, offline and failure states must be understandable. Keyboard access, visible focus, scaling and reduced motion are required.
- Website previews identify sample data and simulated actions. Mobile visitors receive a guided preview and clear Windows installation requirements.
