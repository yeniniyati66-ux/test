const express = require('express');
const multer = require('multer');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

const UPLOAD_DIR = path.join(__dirname, 'uploads');
const OUTPUT_DIR = path.join(__dirname, 'output');
[UPLOAD_DIR, OUTPUT_DIR].forEach(dir => { if (!fs.existsSync(dir)) fs.mkdirSync(dir); });

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, UPLOAD_DIR); },
  filename: function (req, file, cb) {
    const id = uuidv4();
    const ext = path.extname(file.originalname) || '';
    cb(null, id + ext);
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 2000 * 1024 * 1024 } });

app.use(express.static(path.join(__dirname, 'public')));

app.post('/convert', upload.single('video'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const targetFormat = req.body.format || 'mp4';
  const quality = req.body.quality || 'medium';
  const inputPath = req.file.path;
  const outputName = path.parse(req.file.filename).name + '_' + Date.now() + '.' + targetFormat;
  const outputPath = path.join(OUTPUT_DIR, outputName);

  let proc = ffmpeg(inputPath).output(outputPath);

  if (['mp4','webm','mov'].includes(targetFormat)) {
    if (quality === 'low') proc = proc.videoBitrate('500k').size('?x360');
    else if (quality === 'high') proc = proc.videoBitrate('2500k').size('?x1080');
    else proc = proc.videoBitrate('1200k').size('?x720');
  } else if (targetFormat === 'mp3' || targetFormat === 'wav' || targetFormat === 'aac') {
    proc = proc.noVideo().audioBitrate('192k');
  }

  proc.on('end', () => {
    try { fs.unlinkSync(inputPath); } catch(e){}
    res.json({ download: '/download/' + outputName });
    setTimeout(() => {
      try { fs.unlinkSync(outputPath); } catch(e){}
    }, 10 * 60 * 1000);
  }).on('error', (err) => {
    console.error('Conversion error', err);
    try { fs.unlinkSync(inputPath); } catch(e) {}
    res.status(500).json({ error: 'Conversion failed', details: err.message });
  }).run();
});

app.get('/download/:file', (req, res) => {
  const file = req.params.file;
  const filePath = path.join(OUTPUT_DIR, file);
  if (!fs.existsSync(filePath)) return res.status(404).send('File not found');
  res.download(filePath, file, (err) => {
    if (err) console.error('Download error', err);
  });
});

app.listen(PORT, () => console.log(`Video converter running on http://localhost:${PORT}`));
