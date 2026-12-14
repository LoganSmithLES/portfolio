---
title: Pepper, GPT-4o, and pictures that talk back
date: 2026-07-10
summary: For my dissertation I gave a Pepper robot the ability to draw what you're talking about, live. Here's what that taught me about keeping a conversation going.
tags: [research, social-robots, ai]
draft: false
---

Loneliness is a genuine public-health problem, especially later in life, and socially assistive robots are one of the ideas people keep coming back to. The hard part isn't getting someone's attention — a humanoid robot does that on its own. The hard part is *keeping* a conversation meaningful without it feeling fake.

Reminiscence therapy already uses photos, places and objects to help people talk. My dissertation asked a narrower question: **does it matter whether a picture is actually about what you just said?**

## The setup

I built a real-time pipeline around SoftBank's **Pepper** robot. You talk; a microphone and speech-to-text capture it; GPT-4o writes Pepper's reply; and in one condition an image model generates a picture of the topic you've just raised, which appears on the tablet on Pepper's chest.

Most of the engineering effort went into making that feel smooth. Cloud AI is slow and occasionally fails, and a robot that freezes mid-conversation is worse than one that never tried. So the controller runs everything asynchronously, keeps Pepper's body language going while it waits, and falls back to a simpler image if generation takes too long.

## The study

Adults talked to Pepper in three short rounds:

1. **speech only**,
2. **speech plus a generic stock image** matching the topic keyword,
3. **speech plus an AI image** generated from what they'd just said.

It was a small pilot — nine sessions, with six people completing the full protocol — alongside a separate public attitudes survey of thirty people. So: patterns, not proof.

## What came out of it

- AI images were most often picked as the **most engaging**, and scored higher than stock images on matching the topic and helping people think of what to say.
- Speech-only was most often picked as the **most natural**.
- The survey was more cautious: people worried about deception and privacy if AI imagery were used with vulnerable users.

My takeaway is that *relevance*, not just the presence of a picture, is the design variable that matters — and that the best social robot is probably one that knows when **not** to show you anything.

The work has been submitted to the International Conference on Social Robotics (ICSR) 2026. The code is on [GitHub](https://github.com/LoganSmithLES/pepper-engagement-dissertation).
