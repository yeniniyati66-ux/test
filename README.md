# Simple Video Converter

A minimal video/audio converter using Node.js, Express, Multer and fluent-ffmpeg.

## Requirements
- Node.js (14+)
- ffmpeg installed on the system and available in PATH

## Install ffmpeg (example)
- Ubuntu/Debian: `sudo apt update && sudo apt install ffmpeg -y`
- macOS (Homebrew): `brew install ffmpeg`
- Windows: download from https://ffmpeg.org

## Run locally
```bash
npm install
node server.js
```
Open http://localhost:3000

## Notes
- Uploaded files are stored in `uploads/` and converted files in `output/`.
- Converted files are auto-deleted after 10 minutes.
- This is a demo for learning — respect licenses and platform ToS.
