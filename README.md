# Lovora Cinema — سينما لوفورا

A first-person 3D cinema gift experience. One static page, Three.js, no build step.

## The experience

1. **Cinema front at dusk** — LOVORA marquee, warm bulbs, an Enter control.
2. **Ticket booth** — one ticket, with her name and the date on it. It slides out of the window.
3. **Snacks counter** — popcorn pops, a drink, skippable.
4. **The hall** — pick a seat from the rows.
5. **Seated** — house lights dim, a 5-second film-leader countdown, then the video plays fullscreen.
6. **Ending card** — "A Little Love, Forever."

Arabic RTL interface, sound toggle, skip-intro control. No audio plays before the first tap.

## What to change (one place)

Everything personal lives in the `CUSTOMIZATION` object at the top of the `<script type="module">` block in `index.html`:

```js
const CUSTOMIZATION = {
  brand:        'LOVORA',
  yourName:     'آدم',
  herName:      'حبيبتي',            // default name on the ticket (she can type her own)
  occasionDate: '2026-12-20',        // printed on the ticket
  filmTitle:    'A Little Love, Forever',
  closingLine:  'A Little Love, Forever.',
  signature:    'من آدم',
  venue:        'سينما لوفورا',
  ticketNo:     'NO. 0042',
  seatLabel:    'A-7',
  videoUrl:     'placeholder.mp4',
  ...
};
```

### Swap the video

Replace `placeholder.mp4` with the real video, keeping the same file name (or point `videoUrl` at the new path).
Keep it H.264 MP4 so every phone plays it. Landscape 16:9 looks best on the screen.

### Photos

The hall, booth and marquee are built in 3D, so there is nothing to upload for them. If you want real photos
in the posters on the facade, drop them in `assets/` and give `poster1` / `poster2` an `img` path.

## Files

```
index.html              the whole experience (markup, CSS, Three.js scene code)
three.module.js  Three.js r160 (MIT), vendored so nothing depends on a CDN
placeholder.mp4  placeholder clip, see credit below
```

## Placeholder video credit

`placeholder.mp4` is a 10-second clip from **Big Buck Bunny** © Blender Foundation,
licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). It is here only as a stand-in
until the real video is dropped in; delete it when you swap.

## Run locally

Any static server works:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 — a plain `file://` open will not load the ES module.
