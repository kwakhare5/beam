# Beam — Current Implementation Specification

Requirements here are planned or in progress, not a claim of completed behavior. Beam uses Electron, a React renderer, a typed preload bridge, a Windows native helper and a shared website UI. Google, Spotify and optional routing connect to external providers; Windows protects locally stored account tokens.
## Implementation constraints
- Follow the product requirements in [PRD.md](PRD.md), visual direction in [DESIGN.md](DESIGN.md), and reliability work in [docs/beam-reliability/spec.md](docs/beam-reliability/spec.md).
- Preserve existing user data during upgrades; verify monitoring, startup and restart against preserved data.
- Treat documented behavior as a requirement, not proof of implementation. Verify features and website claims before describing them as working.
