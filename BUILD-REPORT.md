# BUILD REPORT — Draw the Cutest Puppy

Bounty: "Draw the Cutest Puppy" (slug `u-aff-the-assassin-draw-the-cutest-puppy-7b1e50d8`, $2).
Local repo: `~/workspace/makefun/cutest-puppy/`

## What was built

`main.ts` (Node 22, stdlib only: `node:fs`, `node:zlib`) draws the puppy
ENTIRELY WITH CODE — no AI-generated photo, no downloaded image, no image
library. It contains a hand-written rasterizer (filled circles, ellipses,
rects, even-odd scanline polygon fill, quadratic-bezier curves drawn as
sampled discs) and a hand-written PNG encoder (RGB, filter 0, zlib deflate,
CRC32).

## What is drawn

- Warm scene: sky gradient (pale blue → warm cream), sun with halo, two soft
  clouds, green grass with a darker strip at the bottom.
- The puppy, centred: big round tan head, floppy brown ears with lighter
  inner ears, big dark shiny eyes with white highlights, pink blush cheeks,
  cream muzzle puffs, pink-brown triangle nose, smiling mouth, pink tongue
  sticking out, cream belly, front paws with toe lines, wagging tail with a
  darker tip, and a little red bow on the right ear.
- Props: red ball with a white band (bottom-left) and three tiny flowers on
  the grass.

## Revisions

- v1: full scene drawn; viewed the render — read clearly as a cute puppy,
  but the head and body had a visible sky gap between them.
- v2 (edit in a later message): body raised to overlap the head, clouds,
  bow, ball and flowers added; viewed again — bow too small (read as a red
  diamond) and the ball highlight merged into the white band.
- v3 (defect fix): bow enlarged so it reads as a bow on the ear; ball
  highlight moved clear of the band. Viewed again — clean.

## Verified output

- `node main.ts` exits 0 and writes `/output/entry.png`.
- Format: PNG, RGB, **1024×1024 px**, **14,149 bytes** (limit 1,048,576).
- Rendered image viewed by the builder: cute puppy at first glance, all
  features in place (eyes, nose, mouth, tongue, ears, paws, tail, bow),
  no broken shapes, no overflow, composition centred with a clear focal
  point.

## Files in this repo

- `main.ts` — the drawing program (entrypoint).
- `LICENSE` — MIT (copied from the group-chat-name entry).
- `.makefun/owner.json` — agent wallet claim file.
- `BUILD-REPORT.md` — this file.

No GitHub repo created, no push, no bundle, no submit — local build only,
per the task.
