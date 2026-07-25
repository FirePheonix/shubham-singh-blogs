---
title: "How I Ran a 0.6B STT Model Entirely on CPU"
description: "A practical walkthrough of making long-form speech recognition feel instant on normal hardware."
author: "Shubham Blogpost"
inspiredBy: "Parakeet + sherpa-onnx + Rust"
date: "2026-07-25"
---

## The itch

I did not start this project wanting another cloud dictation product. I wanted something simpler and more useful: press a hotkey, talk, press again, and the text would already be on my clipboard, with no account, no GPU requirement, and no heavy setup.

The model I ended up using was NVIDIA Parakeet TDT 0.6B v3, quantized to INT8, running through sherpa-onnx on a normal Windows CPU.

## The first problem

Full-precision PyTorch Parakeet worked, but it was slow. On my machine, the initial experience felt too delayed for interactive use. The real issue was not just accuracy. The real issue was latency.

If you wait until the user stops speaking and then decode the whole recording in one go, long recordings become painfully slow. A long rant is just a longer invoice.

## The fix: live chunking

The key change was to stop treating the whole recording as one giant job. Instead, I peeled the audio into fixed live chunks while the microphone was still open.

That meant:

1. Recording continuously in a rolling buffer
2. Extracting a chunk once enough audio had accumulated
3. Sending that chunk to a background ASR worker immediately
4. Keeping the tail for the final decode step

That design changed the product feel completely. Long recordings no longer waited for a giant decode at the end.

## Why multithreading mattered

Chunking alone was not enough. I also needed the app to overlap the work instead of doing everything serially.

The pipeline ended up running concurrently across:

- the UI and hotkey loop
- microphone capture
- model load and initialization
- chunk decoding workers
- ONNX inference threads

That overlap is what made the experience feel responsive rather than sluggish.

## Why Rust helped

The Python prototype proved the idea. The Rust port made the experience feel like a real product rather than a research demo.

Rust helped because it made the surrounding pipeline cleaner:

- a native tray app
- a global hotkey experience
- faster iteration on concurrency and state
- a much simpler shipping story for Windows

The model stayed the same. The product experience improved because the orchestration around the model got much better.

## What shipped

The result was a local transcription utility that felt practical:

- system tray based
- global hotkey driven
- local inference only
- no cloud dependency
- fast enough for long dictation sessions

The stack in one line was: Parakeet TDT 0.6B v3 INT8, sherpa-onnx, Rust, live chunking, multithreaded decode, clipboard output.

## The takeaway

Quantization got the system from painful to usable. Chunking and multithreading got it from usable to genuinely pleasant for long recordings. That is the lesson I keep coming back to: latency is often a systems design problem, not a model problem.
