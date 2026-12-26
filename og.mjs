#!/usr/bin/env node
/*
 * Lovora — the link preview card for this gift.
 *
 * WhatsApp, iMessage, Facebook and X read these tags to draw the little card
 * that shows the gift's picture, its name and one warm line. This script
 * writes that block into index.html from the order's own data, so a new order
 * never ships with a bare link and nobody has to touch tags by hand.
 *
 * Where the values come from (first one found wins):
 *   1. config.js -> window.LOVORA_GIFT.card = { title, description, image, url }
 *   2. og.json   -> { title, description, image, url }
 * Whatever is missing keeps what index.html already has. The image always ends
 * up as an absolute https URL, and if the order has no image of its own it
 * falls back to this template's own og-image.jpg, so a card always has a picture.
 *
 * Run it with:  node og.mjs
 * Vercel runs it on every deploy (see vercel.json), so a push is enough.
 * It never breaks a build: on any problem it leaves index.html as it was.
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";

const START = "<!-- og:start -->";
const END = "<!-- og:end -->";
const DEFAULT_IMAGE = "og-image.jpg";

const read = (f) => (existsSync(f) ? readFileSync(f, "utf8") : "");

function fromConfigJs() {
  const src = read("config.js");
  if (!src) return {};
  try {
    const fakeWindow = {};
    new Function("window", src)(fakeWindow);
    return (fakeWindow.LOVORA_GIFT && fakeWindow.LOVORA_GIFT.card) || {};
  } catch {
    return {};
  }
}

function fromOgJson() {
  const src = read("og.json");
  if (!src) return {};
  try {
    return JSON.parse(src);
  } catch {
    return {};
  }
}

function currentMeta(html, property) {
  const m =
    html.match(new RegExp(`<meta[^>]*property="${property}"[^>]*content="([^"]*)"`, "i")) ||
    html.match(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*property="${property}"`, "i"));
  return m ? m[1] : "";
}

function absolute(url, image) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  try {
    return new URL(image.replace(/^\.?\//, ""), url).href;
  } catch {
    return "";
  }
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function main() {
  if (!existsSync("index.html")) return;
  let html = readFileSync("index.html", "utf8");

  const card = { ...fromOgJson(), ...fromConfigJs() };

  const title = card.title || currentMeta(html, "og:title");
  const description = card.description || currentMeta(html, "og:description");
  const url = card.url || currentMeta(html, "og:url");
  let image = card.image || currentMeta(html, "og:image");
  if (!image || !/^https?:\/\//i.test(image)) {
    image = absolute(url, image) || absolute(url, DEFAULT_IMAGE);
  }
  if (!title || !description || !url || !image) {
    console.log("og: card values incomplete, leaving index.html untouched");
    return;
  }
  const alt = card.imageAlt || currentMeta(html, "og:image:alt") || title;
  const type = /\.png($|\?)/i.test(image) ? "image/png" : "image/jpeg";

  const block = [
    START,
    "<!-- Filled in by og.mjs from the order's config. Do not edit these tags by hand. -->",
    `<meta name="description" content="${esc(description)}">`,
    `<meta property="og:site_name" content="Lovora">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:type" content="${type}">`,
    `<meta property="og:image:alt" content="${esc(alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(description)}">`,
    `<meta name="twitter:image" content="${esc(image)}">`,
    END,
  ].join("\n");

  if (html.includes(START) && html.includes(END)) {
    html = html.replace(new RegExp(`${START}[\\s\\S]*?${END}`), block);
  } else {
    html = html
      .replace(/[ \t]*<meta[^>]*(?:property="og:[^"]*"|name="twitter:[^"]*"|name="description")[^>]*>\s*\n?/gi, "")
      .replace("</head>", block + "\n</head>");
  }

  writeFileSync("index.html", html);
  console.log(`og: card written — ${title}`);
}

try {
  main();
} catch (e) {
  console.log("og: skipped (" + e.message + ")");
}
