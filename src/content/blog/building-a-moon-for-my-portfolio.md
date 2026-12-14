---
title: I built a moon for my portfolio
date: 2026-11-01
summary: A portfolio site with a walkable, physics-driven moon, a lunar rover, a robot arm that solves inverse kinematics in your browser — and zero tracking. Here's how it fits together.
tags: [projects, web, gamedev]
draft: false
---

Most portfolios are a list. I wanted mine to be a place — so if you click the moon on the home page, you land on it.

## The moon

The mission mode is a small 3D game built with **Three.js** and **Rapier**, a physics engine written in Rust and compiled to WebAssembly. You play an astronaut on a procedurally sculpted moon and recover "data modules" that each carry a fact about my work.

The first version was a flat square of ground, and it had an edge you could walk off. So now the moon is round: a 46-metre sphere you can walk all the way around. Pick a direction, keep going for about 290 metres, and you end up back where you started.

Making it round meant switching off the physics engine's usual "down" entirely. Every physics step, each moving body gets a small push towards the centre of the moon instead, so gravity points wherever the ground is. The astronaut is turned every frame so their feet face the centre, the camera carries its heading across the curved surface (parallel transport, if you like differential geometry), and a navigation globe in the corner shows what's over the horizon, because on a moon this small the horizon is only about 20 metres away. The sun goes round once every 20 minutes, so you get a proper day and night; on the far side Earth sets behind you and your helmet lamp switches itself on.

A few other things in there I'm quietly pleased with:

- **The rover.** It's an arcade-style vehicle: the chassis is a real rigid body that rolls with the terrain, but steering and grip are hand-tuned so it feels fun rather than realistic. A self-righting torque stops it flipping onto its roof.
- **The laser.** Hold **Q** and a beam fires from the helmet. It's a physics raycast — anything it hits gets a nudge, so you can push moon rocks around with it.
- **Real imagery.** The Earth hanging in the sky is NASA's Blue Marble, and the Milky Way behind it comes from NASA's Scientific Visualization Studio — both public domain. The ground is a CC0 texture from Poly Haven, desaturated to look like regolith.
- **Easter eggs.** Some film and history references are hidden on the surface. I'm not going to list them.

## The robot arm

The arm on the home page is a three-joint planar manipulator that follows your cursor using **FABRIK** — *Forward And Backward Reaching Inverse Kinematics*. Instead of solving joint angles with trigonometry, it repeatedly drags the chain to the target and then back to its fixed base. A dozen iterations a frame is plenty. Click near the cube to pick it up; let go and it falls.

It's a toy, but it's the same maths that sits under real manipulators, and it was a nice way to put a bit of robotics on the first screen.

## Privacy as an engineering requirement

I wanted to be able to say "this site collects nothing" and have it be *true*, which turned out to shape a lot of small decisions:

- **Fonts are self-hosted.** Loading Google Fonts sends every visitor's IP address to Google.
- **No analytics, no cookies, no forms.** Contact is a plain email link.
- **A strict Content-Security-Policy** means the browser refuses to run any script that isn't part of the site.
- **The travel map shows trips, not addresses** — it deliberately leaves out anywhere I've lived.

## What's next

More robots, more notes from the MSc, and probably more things hidden on the moon. If you find a bug (or an easter egg), tell me.
