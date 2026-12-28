import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function parseOptions() {
  try {
    const parsed = JSON.parse(process.env.OPTIONS_JSON || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function readJsonSafe(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function makeBar(pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const totalBlocks = 10;
  const filled = Math.round((clamped / 100) * totalBlocks);
  return `${'█'.repeat(filled)}${'░'.repeat(totalBlocks - filled)}`;
}

async function fetchChunkProgress() {
  const token = process.env.GH_TOKEN?.trim();
  const repo = process.env.GITHUB_REPOSITORY?.trim();
  const runId = process.env.RUN_ID?.trim();
  if (!token || !repo || !runId) return null;

  try {
    const res = await fetch(
      `https://api.github.com/repos/${repo}/actions/runs/${runId}/jobs?per_page=100`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'X-GitHub-Api-Version': '2022-11-28',
        },
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
    const chunkJobs = jobs.filter((j) => /render chunk|render-chunk/i.test(String(j?.name || '')));
    if (chunkJobs.length === 0) return null;
    const total = chunkJobs.length;
    const completed = chunkJobs.filter((j) => j.status === 'completed').length;
    return {completed, total};
  } catch {
    return null;
  }
}

async function main() {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const opts = parseOptions();
  const chatId =
    process.env.TELEGRAM_CHAT_ID?.trim() ||
    (opts.chat_id !== undefined && opts.chat_id !== null ? String(opts.chat_id).trim() : '');
  const messageId =
    process.env.TELEGRAM_PROGRESS_MESSAGE_ID?.trim() ||
    (opts.progress_message_id !== undefined && opts.progress_message_id !== null
      ? String(opts.progress_message_id).trim()
      : '');

  if (!botToken || !chatId || !messageId) {
    console.log('Telegram progress update skipped (bot token, chat_id, or progress_message_id not set).');
    return;
  }

  const story =
    (await readJsonSafe(path.join(ROOT, 'stories', 'dynamic-story.json'))) ||
    (await readJsonSafe(path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json')));
  const cues = await readJsonSafe(path.join(ROOT, 'src', 'data', 'dynamic-cues.json'));

  const title = process.env.STORY_TITLE?.trim() || story?.title || opts.title || 'New Roblox Reel';
  const storyModel = process.env.STORY_MODEL?.trim() || story?.storyModel || '';
  const durationSec = Number.isFinite(Number(cues?.durationInSeconds))
    ? `${Number(cues.durationInSeconds).toFixed(1)}s`
    : '';
  const runUrl = process.env.RUN_URL?.trim() || '';
  const status = (process.env.STATUS || 'running').trim().toLowerCase();
  const mode = (process.env.MODE || '').trim().toLowerCase();

  let pct = Number(process.env.PCT);
  if (!Number.isFinite(pct)) pct = 0;
  let stage = process.env.STAGE?.trim() || 'Working...';
  let detail = process.env.DETAIL?.trim() || '';

  if (mode === 'chunk') {
    const progress = await fetchChunkProgress();
    if (!progress) return;
    const {completed, total} = progress;
    // Throttle Telegram edits to avoid rate limits (update on 1st, every 3rd, and last chunk)
    if (completed !== 1 && completed !== total && completed % 3 !== 0) {
      return;
    }
    pct = 30 + Math.round((completed / total) * 55);
    const remaining = Math.max(0, total - completed);
    stage = `Rendering video frames (${completed}/${total} chunks)`;
    detail = remaining > 0 ? `${remaining} chunk${remaining === 1 ? '' : 's'} remaining` : 'All chunks finished — preparing merge';
  }

  const icon = status === 'done' ? '✅' : status === 'failed' ? '❌' : '⏳';
  const bar = makeBar(pct);
  const lines = [
    `${icon} <b>${escapeHtml(title)}</b>`,
    `<code>[${bar}] ${Math.round(pct)}%</code>`,
    '',
    `• <b>Stage:</b> ${escapeHtml(stage)}`,
  ];
  if (storyModel) {
    lines.push(`• <b>Story Model:</b> <code>${escapeHtml(storyModel)}</code>`);
  }
  if (durationSec && (status === 'done' || pct >= 25)) {
    lines.push(`• <b>Length:</b> ${escapeHtml(durationSec)}`);
  }
  if (detail) {
    lines.push(`• <b>Info:</b> ${escapeHtml(detail)}`);
  }
  if (runUrl) {
    lines.push(`• <b>Logs:</b> <a href="${escapeHtml(runUrl)}">GitHub Actions Run</a>`);
  }

  const res = await fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      chat_id: chatId,
      message_id: Number(messageId),
      text: lines.join('\n'),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    if (/message is not modified/i.test(body)) return;
    console.warn(`Telegram editMessageText warning (${res.status}): ${body.slice(0, 200)}`);
    return;
  }
  console.log(`Updated Telegram progress message ${messageId}: ${Math.round(pct)}% (${stage})`);
}

main().catch((err) => {
  console.warn(`Telegram progress helper error (non-fatal): ${err?.message || err}`);
});
