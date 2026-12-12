# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Mostly engineering students (confirmed by the maintainer, 2026-12-12): people studying mechanics who need accurate, structured material they can check against a textbook. Curious beginners (car owners, people who have never opened a bonnet) are also served, and plain words always come first (ADR 0014).

## Product Purpose

vmechs (virtual mechanics) explains how machines work through interactive 3D mechanisms you can play, pause, scrub and take apart: cars, clocks and watches, simple machines, and the mechanisms they share (gears, cranks, cams, springs). Success is a student who leaves understanding why a mechanism moves the way it does, and can work its numbers.

## Positioning

Each page is one mechanism driven by one value (for example the crank angle), computed by tested physics functions, never hand-animated. The 3D scene, the subtitles, the timeline and the formulas all read that one value, so what you see is what the numbers say. Every page cites sources, shows its review date, labels its simplifications and has a "Report a mistake" link.

## Operating Context

Read on laptops and phones, often alongside coursework. A lesson is a stage: one visual, one or two sentences of subtitle, one control; the long explanation sits in a steps sheet one tap away. Simple-machine pages end with "The numbers": formulas, a worked example and a practice question with a hidden answer.

## Capabilities and Constraints

- Static SvelteKit site, prerendered, served as a Cloudflare Worker. No server routes.
- Content is organised as machines (car, clocks and watches, simple machines) and mechanisms; one page can be both.
- Open today: 8 pages (four-stroke engine, gears, and six simple machines). Many more are planned in `src/lib/content/systems.ts` and shown as "on the way".
- Lessons may carry an ideal-mechanical-advantage formula (`ima`) and a cover still.
- Part colours: each 3D part has one colour, and the word naming it in the text takes the same colour.
- The homepage must not read like an online course: no "lesson", "start" or "enrol" wording there.

## Brand Commitments

- Name: vmechs. Tagline: "How machines actually work". Footer line: "Mechanics made easy."
- The moving headline "How things move.", with a turning gear as the "o" and a bobbing piston as the full stop, stays (confirmed 2026-12-12).
- Everything else in the current look (paper ground, Archivo, palette) is open to change in the 2026-12 facelift.

## Evidence on Hand

- Cover stills for open pages in `static/covers/` (1280×860).
- Real formulas in lesson frontmatter (`ima`) for the six simple machines; none for gears or the four-stroke engine.
- No testimonials, user counts or institutional endorsements exist. Do not invent them.

## Product Principles

1. Accuracy is the brand: sourced, reviewed, simplifications labelled.
2. Calm, single-focus screens; detail is one tap away, never on screen by default.
3. Show the mechanism working rather than describing it.
4. Explain, never diagnose a reader's own car.

## Accessibility & Inclusion

Required: full keyboard operation, visible focus, reduced motion respected, WCAG AA contrast. Tests must pass without WebGL (fallback branch).
