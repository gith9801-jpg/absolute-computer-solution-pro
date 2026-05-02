// server/routes/translate.js
const express = require('express');
const router = express.Router();
const { translateText, batchTranslate } = require('../translate');

// Translate single text
router.post('/translate', async (req, res) => {
  try {
    const { text, targetLanguage, sourceLanguage } = req.body;
    
    if (!text || !targetLanguage) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const translated = await translateText(text, targetLanguage, sourceLanguage);
    res.json({ 
      success: true, 
      translatedText: translated,
      originalText: text,
      sourceLanguage: sourceLanguage || 'en',
      targetLanguage 
    });
  } catch (error) {
    console.error('API translation error:', error);
    res.status(500).json({ error: 'Translation failed' });
  }
});

// Translate multiple texts
router.post('/translate-batch', async (req, res) => {
  try {
    const { texts, targetLanguage, sourceLanguage } = req.body;
    
    if (!texts || !Array.isArray(texts) || !targetLanguage) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const translated = await batchTranslate(texts, targetLanguage, sourceLanguage);
    res.json({ 
      success: true, 
      translations: translated,
      sourceLanguage: sourceLanguage || 'en',
      targetLanguage 
    });
  } catch (error) {
    console.error('API batch translation error:', error);
    res.status(500).json({ error: 'Batch translation failed' });
  }
});

// Detect language
router.post('/detect', async (req, res) => {
  try {
    const { text } = req.body;
    
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || 'your-project-id';
    const location = 'global';
    
    const request = {
      parent: `projects/${projectId}/locations/${location}`,
      content: text,
    };
    
    const [response] = await translationClient.detectLanguage(request);
    res.json({ 
      success: true, 
      language: response.languages[0].languageCode,
      confidence: response.languages[0].confidence
    });
  } catch (error) {
    console.error('Language detection error:', error);
    res.status(500).json({ error: 'Language detection failed' });
  }
});

module.exports = router;