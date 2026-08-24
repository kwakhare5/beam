# Tasks

- [x] 1. Preserve existing uncommitted work, user data, database schema, dependencies and tests; trace callers and present each deletion candidate and its impact for approval.
- [x] 2. Delete the unused Spotify search path and its website claims while retaining Spotify connection, playback and playlists.
- [x] 3. Keep the test-referenced `searchClipboardItems` helper; its removal and treatment of the existing test remain a separate decision.
- [x] 4. Consolidate the duplicated website feature-color map; retain the watcher comments and both separately used logo assets.
- [x] 5. Move the shared download drag-format constant out of `BeamRail`.
- [x] 6. Review the resulting diff and report removals and possible breakage; do not run tests or builds, fix bugs, rebuild features, push or deploy in this cleanup.
- [ ] 7. Map affected implementation and callers; preserve existing uncommitted work, user data, schema, tests and Spotify playback.
- [ ] 8. Rebuild navigation state and window bounds coordination.
- [ ] 9. Rebuild clipboard and Downloads behavior after navigation.
- [ ] 10. Rebuild Calendar, alerts and timers after clipboard and Downloads.
- [ ] 11. Rebuild Shelf after Calendar, alerts and timers.
- [ ] 12. Rebuild setup and website demo after Shelf.
- [ ] 13. Review integrated changes; do not run tests or builds unless the user lifts the restriction.
