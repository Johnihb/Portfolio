---
name: portfolio
description: Guidance for making consistent, maintainable changes to this React portfolio.
---

# portfolio

Instructions for the agent to follow when this skill is activated.

## When to use

Use when creating, changing, or reviewing this portfolio's UI, window behavior, content, or project configuration.

## Instructions

1. Inspect the relevant component, shared state, constants, styles, and existing patterns before editing.
2. Keep changes scoped to the requested behavior; preserve the macOS-style window interactions and responsive layout.
3. Use the existing module aliases and dependencies. Update `CLAUDE.md` when architecture or documented behavior changes.
4. Validate code changes with `npm run lint` and `npm run build`; report any unrelated existing failures.
