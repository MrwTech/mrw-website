#!/usr/bin/env node
// Generate or edit an image with Google AI Studio (Gemini image models).
// Reads GOOGLE_AI_STUDIO_API_KEY and GOOGLE_AI_STUDIO_MODEL from ../.env
//
// Usage:
//   node tools/generate-image.mjs --prompt "..." --out assets/img/hero-night [--image assets/img/hero-source.jpg]
//
// --out is given without an extension; the right one (.png/.jpg/.webp) is added from the API response.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function loadEnv() {
  let text = '';
  try { text = await readFile(resolve(root, '.env'), 'utf8'); } catch { /* fall back to process env */ }
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[++i];
  }
  return out;
}

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const EXT = { 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' };

await loadEnv();
const args = parseArgs(process.argv.slice(2));
const key = process.env.GOOGLE_AI_STUDIO_API_KEY;
const model = process.env.GOOGLE_AI_STUDIO_MODEL;

if (!key) { console.error('GOOGLE_AI_STUDIO_API_KEY is empty. Add it to .env'); process.exit(1); }
if (!model) { console.error('GOOGLE_AI_STUDIO_MODEL is empty. Add it to .env'); process.exit(1); }
if (!args.prompt || !args.out) {
  console.error('Usage: node tools/generate-image.mjs --prompt "..." --out assets/img/name [--image input.jpg]');
  process.exit(1);
}

const parts = [{ text: args.prompt }];
if (args.image) {
  const file = resolve(root, args.image);
  const mime = MIME[extname(file).toLowerCase()];
  if (!mime) { console.error('--image must be .png, .jpg or .webp'); process.exit(1); }
  parts.push({ inlineData: { mimeType: mime, data: (await readFile(file)).toString('base64') } });
}

const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
console.log(`Model: ${model}${args.image ? ` | input: ${args.image}` : ''}\nGenerating...`);

const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
  body: JSON.stringify({
    contents: [{ parts }],
    generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
  }),
});

const body = await res.json().catch(() => ({}));
if (!res.ok) {
  console.error(`API error ${res.status}: ${body.error?.message ?? JSON.stringify(body).slice(0, 500)}`);
  process.exit(1);
}

const outParts = body.candidates?.[0]?.content?.parts ?? [];
const img = outParts.find(p => (p.inlineData ?? p.inline_data)?.data);
if (!img) {
  const why = outParts.map(p => p.text).filter(Boolean).join(' ') || body.promptFeedback?.blockReason || 'no image returned';
  console.error(`No image in response: ${why}`);
  process.exit(1);
}

const data = img.inlineData ?? img.inline_data;
const mime = data.mimeType ?? data.mime_type ?? 'image/png';
const target = resolve(root, args.out) + (EXT[mime] ?? '.png');
await mkdir(dirname(target), { recursive: true });
await writeFile(target, Buffer.from(data.data, 'base64'));
console.log(`Saved ${target}`);
