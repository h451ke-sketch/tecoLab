import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outputPath = path.join(__dirname, 'public', 'vlog.mp4');

// Multiple free stock video CDN URLs to try (person speaking / vlog style)
const urls = [
  'https://videos.pexels.com/video-files/4778611/4778611-sd_640_360_30fps.mp4',
  'https://videos.pexels.com/video-files/6386077/6386077-sd_640_360_25fps.mp4',
  'https://videos.pexels.com/video-files/5532771/5532771-sd_640_360_25fps.mp4',
  'https://videos.pexels.com/video-files/3015482/3015482-sd_640_360_24fps.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
];

function download(url) {
  return new Promise((resolve, reject) => {
    console.log(`Trying: ${url}`);
    const req = https.get(url, { 
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 15000
    }, (res) => {
      // Handle redirects
      if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 303) {
        console.log(`  Redirect -> ${res.headers.location}`);
        download(res.headers.location).then(resolve).catch(reject);
        return;
      }

      // Check for errors
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode}`));
        return;
      }

      // Check content type is video
      const contentType = res.headers['content-type'] || '';
      if (!contentType.includes('video') && !contentType.includes('octet-stream')) {
        let body = '';
        res.on('data', c => body += c);
        res.on('end', () => reject(new Error(`Not a video: ${contentType}, body starts: ${body.slice(0, 100)}`)));
        return;
      }

      const totalBytes = parseInt(res.headers['content-length'] || '0', 10);
      console.log(`  Content-Type: ${contentType}, Size: ${(totalBytes / 1024 / 1024).toFixed(1)} MB`);

      const file = fs.createWriteStream(outputPath);
      let downloaded = 0;

      res.on('data', (chunk) => {
        downloaded += chunk.length;
        if (totalBytes > 0) {
          const pct = ((downloaded / totalBytes) * 100).toFixed(0);
          process.stdout.write(`\r  Downloading: ${pct}%`);
        }
      });

      res.pipe(file);
      file.on('finish', () => {
        file.close();
        console.log(`\n  Download completed! Saved to ${outputPath}`);
        resolve(true);
      });
      file.on('error', reject);
    });

    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
    req.on('error', reject);
  });
}

async function main() {
  // Delete old broken file if it exists
  if (fs.existsSync(outputPath)) {
    fs.unlinkSync(outputPath);
    console.log('Deleted old vlog.mp4');
  }

  for (const url of urls) {
    try {
      await download(url);
      console.log('\nSuccess! Video is ready.');
      return;
    } catch (err) {
      console.log(`  Failed: ${err.message}`);
    }
  }
  console.log('\nAll URLs failed. Please download a video manually.');
}

main();
