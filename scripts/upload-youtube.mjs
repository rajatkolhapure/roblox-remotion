import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function loadEnvLocal() {
  const envPath = path.join(ROOT, '.env.local');
  let raw;
  try {
    raw = await fs.readFile(envPath, 'utf8');
  } catch (err) {
    if (err && err.code === 'ENOENT') return;
    throw err;
  }
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

async function getAccessToken(clientId, clientSecret, refreshToken) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    throw new Error(`YouTube OAuth token refresh failed (${res.status}): ${await res.text()}`);
  }
  const data = await res.json();
  if (!data?.access_token) {
    throw new Error('YouTube OAuth token refresh succeeded but access_token was missing.');
  }
  return data.access_token;
}

function sanitizeTitle(rawTitle) {
  const cleaned = String(rawTitle || '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const base = cleaned || 'Roblox Story';
  if (/#shorts\b/i.test(base)) {
    return base.slice(0, 100).trim();
  }
  const suffix = ' #Shorts';
  const maxBaseLen = 100 - suffix.length;
  return `${base.slice(0, maxBaseLen).trim()}${suffix}`;
}

function sanitizeDescription(rawDescription, fallbackTitle) {
  const cleaned = String(rawDescription || '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();

  const fallback = `${fallbackTitle} #roblox #robloxstory #shorts`;
  return (cleaned || fallback).slice(0, 4900);
}

async function initiateResumableUpload(accessToken, videoLength, snippet, privacyStatus) {
  return fetch(
    'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json; charset=UTF-8',
        'X-Upload-Content-Length': String(videoLength),
        'X-Upload-Content-Type': 'video/mp4',
      },
      body: JSON.stringify({
        snippet,
        status: {
          privacyStatus,
          selfDeclaredMadeForKids: false,
        },
      }),
      signal: AbortSignal.timeout(30_000),
    }
  );
}

async function main() {
  await loadEnvLocal();

  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  const refreshToken = process.env.YOUTUBE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    console.log('YouTube credentials not configured — skipping YouTube upload.');
    return;
  }

  const videoPath = process.env.VIDEO_PATH
    ? path.resolve(ROOT, process.env.VIDEO_PATH)
    : path.join(ROOT, 'out', 'dynamic-story.mp4');
  const storyboardPath = process.env.STORYBOARD_PATH
    ? path.resolve(ROOT, process.env.STORYBOARD_PATH)
    : path.join(ROOT, 'src', 'data', 'dynamic-storyboard.json');
  const storyboard = JSON.parse(await fs.readFile(storyboardPath, 'utf8'));
  const videoBytes = await fs.readFile(videoPath);
  if (videoBytes.length === 0) {
    throw new Error(`YouTube upload aborted: ${videoPath} is empty (0 bytes).`);
  }

  const title = sanitizeTitle(storyboard.title);
  const description = sanitizeDescription(storyboard.description, title);
  const requestedPrivacy = (process.env.YOUTUBE_PRIVACY_STATUS || 'public').trim().toLowerCase();
  let privacyStatus = ['public', 'unlisted', 'private'].includes(requestedPrivacy)
    ? requestedPrivacy
    : 'public';

  const snippet = {
    title,
    description,
    categoryId: '20', // Gaming
    tags: ['roblox', 'robloxstory', 'shorts', 'robloxshorts'],
  };

  const accessToken = await getAccessToken(clientId, clientSecret, refreshToken);

  // Step 1: Initiate resumable upload (with private fallback for unverified OAuth apps)
  let initRes = await initiateResumableUpload(
    accessToken,
    videoBytes.length,
    snippet,
    privacyStatus
  );

  if (!initRes.ok && privacyStatus !== 'private' && (initRes.status === 400 || initRes.status === 403)) {
    const errText = await initRes.text();
    console.warn(
      `YouTube init failed with privacyStatus="${privacyStatus}" (${initRes.status}): ${errText}. ` +
        'Retrying with privacyStatus="private" (unverified OAuth app fallback)...'
    );
    privacyStatus = 'private';
    initRes = await initiateResumableUpload(
      accessToken,
      videoBytes.length,
      snippet,
      privacyStatus
    );
  }

  if (!initRes.ok) {
    throw new Error(`YouTube upload init failed (${initRes.status}): ${await initRes.text()}`);
  }

  const uploadUrl = initRes.headers.get('location');
  if (!uploadUrl) {
    throw new Error('YouTube did not return resumable upload URL');
  }

  // Step 2: Upload MP4 bytes
  const uploadRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Length': String(videoBytes.length),
    },
    body: videoBytes,
    signal: AbortSignal.timeout(300_000),
  });

  if (!uploadRes.ok) {
    throw new Error(`YouTube video upload failed (${uploadRes.status}): ${await uploadRes.text()}`);
  }

  const result = await uploadRes.json();
  if (!result?.id) {
    throw new Error(`YouTube upload succeeded but response did not include video id: ${JSON.stringify(result)}`);
  }
  console.log(`Uploaded YouTube Short: https://youtube.com/shorts/${result.id} (${privacyStatus})`);

  // Step 3 (best-effort): Upload hero-prop custom thumbnail if extracted by CI
  const thumbPath = process.env.THUMBNAIL_PATH
    ? path.resolve(ROOT, process.env.THUMBNAIL_PATH)
    : path.join(ROOT, 'out', 'thumbnail.jpg');
  try {
    const thumbBytes = await fs.readFile(thumbPath);
    if (thumbBytes.length > 0 && thumbBytes.length < 2 * 1024 * 1024) {
      const thumbRes = await fetch(
        `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(result.id)}&uploadType=media`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'image/jpeg',
            'Content-Length': String(thumbBytes.length),
          },
          body: thumbBytes,
          signal: AbortSignal.timeout(30_000),
        },
      );
      if (thumbRes.ok) {
        console.log(`Uploaded custom YouTube thumbnail from ${thumbPath}`);
      } else {
        console.warn(`YouTube custom thumbnail skipped (${thumbRes.status}): ${await thumbRes.text()}`);
      }
    }
  } catch (err) {
    if (err?.code !== 'ENOENT') {
      console.warn(`YouTube custom thumbnail upload skipped: ${err?.message || err}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
