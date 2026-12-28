import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const MAX_TELEGRAM_VIDEO_BYTES = 49 * 1024 * 1024; // Telegram Bot API 50 MB upload limit

function resolveChatId() {
  const envChat = process.env.TELEGRAM_CHAT_ID?.trim();
  if (envChat) return envChat;
  try {
    const opts = JSON.parse(process.env.OPTIONS_JSON || '{}');
    if (opts && opts.chat_id !== undefined && opts.chat_id !== null && String(opts.chat_id).trim()) {
      return String(opts.chat_id).trim();
    }
  } catch {
    // ignore malformed options_json
  }
  return '';
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function readJsonSafe(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = resolveChatId();

  if (!token || !chatId) {
    console.log(
      'TELEGRAM_BOT_TOKEN or chat ID (TELEGRAM_CHAT_ID / options_json.chat_id) not set — skipping Telegram preview.',
    );
    return;
  }

  const videoPath = process.env.VIDEO_PATH
    ? path.resolve(ROOT, process.env.VIDEO_PATH)
    : path.join(ROOT, 'out', 'dynamic-story.mp4');
  const thumbPath = process.env.THUMBNAIL_PATH
    ? path.resolve(ROOT, process.env.THUMBNAIL_PATH)
    : path.join(ROOT, 'out', 'thumbnail.jpg');
  const storyboardPath = process.env.STORYBOARD_PATH
    ? path.resolve(ROOT, process.env.STORYBOARD_PATH)
    : path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json');
  const cuesPath = process.env.CUES_PATH
    ? path.resolve(ROOT, process.env.CUES_PATH)
    : path.join(ROOT, 'src', 'data', 'dynamic-cues.json');

  const stat = await fs.stat(videoPath);
  const storyboard = await readJsonSafe(storyboardPath);
  const cues = await readJsonSafe(cuesPath);

  const title = storyboard?.title || 'Untitled Roblox Short';
  const durationSec = Number.isFinite(Number(cues?.durationInSeconds))
    ? Math.round(Number(cues.durationInSeconds))
    : undefined;
  const runUrl = process.env.RUN_URL?.trim() || '';
  const runId = process.env.RUN_ID?.trim() || '';
  const startLoc = storyboard?.beats?.[0]?.location || '';
  const twistType = storyboard?.twistType || '';
  const storyModel = storyboard?.storyModel || '';

  const captionLines = [
    `<b>Preview Ready (Upload Skipped)</b>`,
    `<b>${escapeHtml(title)}</b>`,
  ];
  if (storyModel) captionLines.push(`Story Model: <code>${escapeHtml(storyModel)}</code>`);
  if (durationSec !== undefined) captionLines.push(`Length: ${durationSec}s`);
  if (startLoc) captionLines.push(`Start: ${escapeHtml(startLoc)}`);
  if (twistType) captionLines.push(`Twist: ${escapeHtml(twistType)}`);
  if (runUrl) captionLines.push(`<a href="${escapeHtml(runUrl)}">GitHub Run ${escapeHtml(runId || '')}</a>`.trim());
  const caption = captionLines.join('\n').slice(0, 1024);

  if (stat.size > MAX_TELEGRAM_VIDEO_BYTES) {
    const sizeMb = (stat.size / (1024 * 1024)).toFixed(1);
    console.warn(`Video is ${sizeMb} MB (>49 MB Telegram Bot API limit); sending link message instead.`);
    const msgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        chat_id: chatId,
        text: `${caption}\n\nFile was ${sizeMb} MB (over Telegram's 50 MB bot limit). Download the MP4 artifact from the GitHub Actions run link above.`,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!msgRes.ok) {
      throw new Error(`Telegram sendMessage failed (${msgRes.status}): ${await msgRes.text()}`);
    }
    console.log(`Sent Telegram review link message to chat ${chatId}`);
    return;
  }

  const videoBytes = await fs.readFile(videoPath);
  const form = new FormData();
  form.append('chat_id', chatId);
  form.append('caption', caption);
  form.append('parse_mode', 'HTML');
  form.append('supports_streaming', 'true');
  form.append('width', '1080');
  form.append('height', '1920');
  if (durationSec !== undefined) {
    form.append('duration', String(durationSec));
  }
  form.append(
    'video',
    new Blob([videoBytes], {type: 'video/mp4'}),
    path.basename(videoPath),
  );

  try {
    const thumbBytes = await fs.readFile(thumbPath);
    if (thumbBytes.length > 0 && thumbBytes.length < 200 * 1024) {
      form.append(
        'thumbnail',
        new Blob([thumbBytes], {type: 'image/jpeg'}),
        'thumbnail.jpg',
      );
    }
  } catch {
    // thumbnail is optional
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendVideo`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) {
    throw new Error(`Telegram sendVideo failed (${res.status}): ${await res.text()}`);
  }
  console.log(`Sent Telegram preview video (${(stat.size / (1024 * 1024)).toFixed(1)} MB) to chat ${chatId}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
