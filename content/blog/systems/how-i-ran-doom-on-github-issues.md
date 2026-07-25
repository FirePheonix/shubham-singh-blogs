---
title: "How I Ran Doom on GitHub Issues"
description: "A story about turning GitHub Issues into a strange but surprisingly coherent game loop."
author: "Shubham Blogpost"
inspiredBy: "DoomGeneric + GitHub Issues"
date: "2026-07-25"
---

## The idea

I started this project from a technical itch. Doom had already shown up on calculators, pregnancy tests, and other unlikely surfaces. The question became: what is the most unreasonable interface I already use every day?

For me, that answer was GitHub Issues.

It already had comments, timestamps, history, and a thread model. It was collaborative, scriptable, and deeply text-first. It was also clearly not a game UI, which made the idea interesting.

## The core concept

The initial concept was simple:

- one issue becomes a game session
- each new comment becomes an input batch
- the issue body becomes the display surface

In other words, a GitHub issue could behave like a game session if comments were treated as commands and the issue body was used as the rendered frame.

## Why Doom was a good fit

Doom is a good candidate for this kind of port because the runtime requirements are small. The renderer can be driven through a framebuffer, the simulation loop can advance at a fixed rate, and the input surface is compact.

That made DoomGeneric especially useful. It gave me a portability layer where I only needed to provide input polling, timing, and frame handoff. Once I realized I could capture the final framebuffer and publish it into markdown, the whole direction became much more concrete.

## The first prototype

The first version was intentionally blunt. A new issue became a session. A new comment became a command batch. The system was rough, but it proved that the main path worked: input capture, issue updates, and rendered output all fit together.

Over time, the rendering path became more serious. Instead of placeholder output, the issue body started reflecting actual frames from the game loop.

## Performance and state

The next challenge was not correctness; it was performance.

Replaying the full command history every time a new update arrived became expensive very quickly. That pushed me toward live session state. Instead of reconstructing the entire game history each time, I moved to persistent workers that kept state in memory and only stepped the new command batches.

That changed the feel of the system dramatically. It no longer behaved like a replay demo. It felt like an active, evolving game session built on top of a very odd interface.

## The strange part that made it work

The most interesting lesson was not that Doom could run in issues. It was that the constraint made the architecture clearer.

GitHub gave me durable logs, deterministic input chunks, and visible state transitions, but it also removed every comfort a normal game UI provides. That forced the system to be careful about:

- latency
- locking
- idempotency
- state preservation
- error visibility

That made the whole thing more interesting than the novelty alone.

## What I learned

The project ended up being a lesson in interface constraint design. A text-thread UI is not a game UI, but it can still host a game loop if you treat the platform as a transport layer rather than a display surface.

The result was a system that sounded absurd but was technically coherent: comment-driven inputs, persistent session state, framebuffer capture, and markdown-based rendering.

That made the project valuable not because it was funny, but because it forced me to design around an unusual but real platform contract.
