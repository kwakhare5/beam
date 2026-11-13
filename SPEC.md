# Beam — Implementation Specification

Beam uses Electron, a React renderer, a typed preload bridge, a Windows native helper (`native/BeamBridge`), and a Next.js website (`site/`) sharing UI components and styles from `src/ui`.

## Constraints
- Follow [PRD.md](PRD.md), [GLOSSARY.md](GLOSSARY.md), and the active redesign spec at `.scratch/beam-notara-redesign/spec.md`.
- Keep all styling aligned with `src/ui/styles/tokens.css`.
- Store account tokens locally using Windows encryption.
- Never delete original user files or external accounts.
