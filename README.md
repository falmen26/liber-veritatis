# LIBER VERITATIS

**v0.0.1 — Bellringer | Stage IV foundation**

A browser-based medieval investigative RPG focused on theology, moral choice, exploration and immersive manuscript-inspired storytelling. Built with React, TypeScript and Vite.

## Development

Use Node.js 24 LTS and npm.

```sh
npm ci
npm run dev
```

Before submitting changes:

```sh
npm run lint
npm run build
node --test tests/*.test.mjs
npm audit --audit-level=high
```

## Playable foundation

The Silent Bell is a short prototype, not the complete opening chapter. Its eight foundational systems are:

- Dedicated responsive gameplay interface
- Versioned local autosave and Continue
- Investigation journal
- Decision-driven Canonical Hours
- Unlockable Codex Veritatis
- Physical inventory and item conditions
- Vita Interior: qualitative conscience and spiritual recollections
- Opt-in atmospheric Web Audio with independent persistent volumes

Saves replay decision history. Audio preferences are stored separately. Both are local to the browser origin, so changing the localhost port or browser profile may make them appear absent.

Divine grace is not a spendable currency or a judgment of the player's soul. The original internal numeric field remains for regression compatibility. Audio is procedural, and the missing bell is intentionally silent in this chapter.

## Milestone

Stage IV systems passed the developer's manual acceptance checks on their feature branches. The unified foundation is subject to integration validation. Stage V will expand the narrative into a playable vertical slice.

