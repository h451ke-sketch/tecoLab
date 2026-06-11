// Import a YouTube video into public/ for testing.
// Usage: node download-youtube.js [youtube-url] [output-name]
// Example: node download-youtube.js https://www.youtube.com/watch?v=jNQXAC9IVRw youtube
// Requires tools/yt-dlp.exe (downloaded from https://github.com/yt-dlp/yt-dlp/releases)
// Note: @distube/ytdl-core no longer works against current YouTube — yt-dlp is used instead.
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ytdlp = path.join(__dirname, 'tools', 'yt-dlp.exe');

const url = process.argv[2] || 'https://www.youtube.com/watch?v=jNQXAC9IVRw';
const name = process.argv[3] || 'youtube';
const outputPath = path.join(__dirname, 'public', `${name}.mp4`);

if (!fs.existsSync(ytdlp)) {
  console.error('tools/yt-dlp.exe not found. Download it from https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe');
  process.exit(1);
}

if (fs.existsSync(outputPath)) {
  fs.unlinkSync(outputPath);
  console.log(`Deleted old ${name}.mp4`);
}

console.log(`Downloading: ${url}`);
execFileSync(ytdlp, [
  '--no-check-certificates',
  // Progressive mp4 (audio+video in one file, no ffmpeg needed)
  '-f', 'best[ext=mp4][acodec!=none][vcodec!=none]/18',
  '-o', outputPath,
  url,
], { stdio: 'inherit' });

const size = fs.statSync(outputPath).size;
console.log(`Done! Saved to ${outputPath} (${(size / 1024 / 1024).toFixed(2)} MB)`);
