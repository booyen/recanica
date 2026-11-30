# Recanica docs site brief

## Purpose

Explain the Recanica working method and show its release proof. This site is the
product’s own front door; it is not a starter theme or a kit catalogue.

## Readers

- Someone sent here by a link who needs to know what Recanica is and how to start.
- An implementer comparing approaches and looking for the working rules.
- An AI agent fetching machine-readable method guidance.

## Main action

Read the method, then check the proof. A secondary action is to open the
installation steps and start a project with `npx recanica start`.

## Brand direction

A site-only instrument console: full-width sections (D-001), a clear reading
measure for prose, restrained colour, mono metadata and precise rules. These
values belong to this site only. They are not Recanica defaults and must not
transfer to an adopting project. Recanica ships no required palette, font,
radius, spacing scale or component set.

## Stack

Next.js App Router, React, Tailwind CSS v4, TypeScript, Shiki for code samples.
The site owns every component and theme value it renders.

## Scope

- Surfaces: the public site and its docs section.
- In scope: method, proof, limits, installation and AI guidance.
- Out of scope: a UI kit, component registry, example apps, demos and templates.

## Done condition

- Navigation leads with Method, Proof and Limits; no kit destination exists.
- The build-time proof reports two PASS fixtures with 0 errors and 0 warnings.
- `recanica check`, typecheck, build and a rendered review at small and large
  widths pass; the handoff is recorded in the shared TODO.
