# Beam — Current Implementation Specification

Requirements here are planned or in progress, not a claim of completed behavior. Beam uses Electron, a React renderer, a typed preload bridge, a Windows native helper and a shared website UI. Google, Spotify and optional routing connect to external providers; Windows protects locally stored account tokens.
## Approved redesign specification (in progress)
- Audit and redesign the app and website UI first, then audit feature status and propose ordered product and UX improvement tickets for approval.
- Use the existing `src/ui/styles/tokens.css` light tokens and the Inter / Plus Jakarta Sans type pairing. Orange is restrained; cobalt blue is functional emphasis, including focus and links.
- Validate the labeled navigation for compactness, discoverability, accessible names, keyboard access and focus. Persist the last selected view across launches, use Today as fallback, and prioritize contextual pill opens.
- Start clipboard and Downloads monitoring automatically, including after helper restart, without consent settings or monitoring switches.
- Upgrade without deleting or overwriting existing user data. Keep clipboard exclusions and explicit, confirmed clearing controls; verify startup and restart against preserved data.
- Audit documented functionality against the implementation, then complete and verify remaining work. Website demonstrations must identify sample data and simulated behavior, and must not claim unverified integrations are live.
