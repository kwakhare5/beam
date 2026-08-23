# Beam — Current Design Direction

## Approved redesign direction (in progress)
- Redesign the app shell and screens, then the website, before the product and feature improvement phase. Preserve existing behavior and data during the UI work.
- Keep the existing light palette in `src/ui/styles/tokens.css`: paper/hover `#F5F5F7`, surface `#FFFFFF`, ink `#1D1D1F`, muted `#6E6E73`, hairline `#E5E5EA`, bevel `#D2D2D7`, cobalt `#0071E3`, orange `#FB7C01`, emerald `#10A760`, and gold `#E5A915`.
- Keep Inter for UI and Plus Jakarta Sans for display. Use orange sparingly; reserve blue for functional emphasis such as links, focus, and actions. Do not introduce decorative color proliferation.
- A labeled rail is implemented in the shared shell and browser-tested; validate its layout on Windows and smaller displays. Preserve accessible names and visible focus.
- Design a remembered last view, with intentional contextual entry points and a clear fallback; the interaction and persistence are planned.
- Clipboard and Downloads monitoring start automatically without opt-in switches; communicate this clearly and preserve existing data.
- The website must distinguish sample data and demonstrations from live integrations; do not imply unfinished features work.

Use comfortable spacing, clear primary actions, subtle motion and layouts that adapt to available screen space. The app prioritizes quick tasks; the website explains the product and shows the preview prominently.
