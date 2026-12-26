# The gift's link preview (WhatsApp card)

When the customer opens the link on WhatsApp it should arrive as a card with a
picture, a name and one warm line, not as a bare blue link.

Everything for that lives in `og.json` in this repo:

| field | what to put |
|---|---|
| `title` | the recipient's name or the occasion, plus at most a few words: `"Happy Birthday, Nour"` |
| `description` | one warm line, the way the gift would say it. No prices. No emojis unless the gift itself uses one |
| `image` | a 1200x630 JPEG or PNG of this gift. Leave it empty and the template's own `og-image.jpg` is used, so a card always has a picture |
| `imageAlt` | one short line describing the picture, for people who cannot see it |
| `url` | the link the customer is sent, which is this order's Vercel address |

`og.mjs` reads that file and writes the tags into `index.html`. Vercel runs it on
every deploy (`vercel.json`), so a push is all it takes. Running it by hand is
`node og.mjs`.

## Order checklist

1. Copy this template for the order.
2. Set `unlockAt` and the customer's content in the template's config file.
3. Fill `og.json`: `title`, `description`, `image`, `url`.
4. Put the card picture in the repo at the path `og.json` names, 1200x630.
5. Push. The deploy writes the tags and the link previews as the gift.

## Checking it

Open the link with `?v=1` on the end, or any other new query string. WhatsApp and
Facebook remember the preview they made for an exact URL, so an old link can keep
showing its old card; a new order always has a new URL, so it is never affected.
