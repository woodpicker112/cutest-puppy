# Strategy — Draw the Cutest Puppy

## The entry

One image, `entry.png` (1024×1024), of a cute puppy drawn entirely with code.
`main.ts` (Node 22, stdlib only) runs a hand-written rasterizer and PNG
encoder and writes the image to `/output/entry.png`. No photo, no download,
no image library — every pixel comes from shapes and curves in code.

## Why this puppy wins on the judge's criteria

The judge picks the image that is cuter at first glance, then craft,
originality, and fit to the theme.

1. **Cute at first glance.** The design leads with the features people
   read as "puppy" in under a second: a big round head, oversized floppy
   ears, large dark eyes with white highlights, blush cheeks, a cream
   muzzle, a pink-brown nose, a smiling mouth, and a pink tongue. The
   eyes are the focal point — two large shiny dots with highlights,
   centred high on the face.
2. **Craft.** Warm, friendly palette (tan, cream, chocolate brown, soft
   sky blue, grass green) with a clear focal point and a centred
   composition. Details that reward a second look: inner ears, toe lines
   on the paws, a wagging tail with a darker tip, a red bow on one ear,
   a red ball, three small flowers, sun and clouds. Nothing overflows
   the frame; the puppy fills it without crowding.
3. **Originality.** A hand-drawn code cartoon, not a generic puppy photo
   or a traced image. The bow, ball, and flowers give it a small story
   (a puppy playing on a sunny day) instead of a floating head.
4. **Fit.** The whole scene belongs to the brief: one cute puppy, drawn
   with code, in a cheerful style a viewer reads as "aww" immediately.

## How it is drawn

`main.ts` implements a tiny canvas in code: filled circles, ellipses,
rectangles, scanline polygon fills, and quadratic-bezier curves, layered
back to front (sky → grass → sun/clouds → tail → body → head → ears →
face → bow → ball/flowers), then encodes the frame as an RGB PNG
(filter 0, zlib deflate, CRC32) — all standard library, no dependencies.

## Verification

- `node main.ts` exits 0 and writes `/output/entry.png`: PNG, RGB,
  1024×1024, 14,149 bytes (limit 1,048,576).
- The final render was viewed directly: the puppy reads clearly at
  first glance, all features in place, no broken shapes, no overflow.
- Three revisions: v1 fixed a sky gap between head and body; v2 added
  the bow, ball, flowers, and clouds; v3 fixed the bow (too small, read
  as a diamond) and the ball highlight (merged into the band).
