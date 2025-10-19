const express = require('express');
const multer = require('multer');
const { Configuration, OpenAIApi } = require('openai');

const router = express.Router();
const upload = multer();

const configuration = new Configuration({
  apiKey: process.env.OPENAI_KEY,
});
const openai = new OpenAIApi(configuration);

router.post('/speech-to-text', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    const response = await openai.createTranscription(
      req.file.buffer,
      'whisper-1'
    );

    res.json({ text: response.data.text });
  } catch (error) {
    console.error('Speech to text error:', error);
    res.status(500).json({ error: 'Speech to text failed' });
  }
});

module.exports = router;