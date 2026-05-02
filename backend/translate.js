// server/translate.js
const { TranslationServiceClient } = require('@google-cloud/translate');
const path = require('path');

// Initialize the Translation client
// You need to download service account key from Google Cloud Console
const translationClient = new TranslationServiceClient({
  keyFilename: path.join(__dirname, 'service-account-key.json')
});

const translateText = async (text, targetLanguage, sourceLanguage = 'en') => {
  try {
    const projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || 'your-project-id';
    const location = 'global';
    
    const request = {
      parent: `projects/${projectId}/locations/${location}`,
      contents: [text],
      mimeType: 'text/plain',
      sourceLanguageCode: sourceLanguage,
      targetLanguageCode: targetLanguage,
    };

    const [response] = await translationClient.translateText(request);
    return response.translations[0].translatedText;
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original text on error
  }
};

const batchTranslate = async (texts, targetLanguage, sourceLanguage = 'en') => {
  try {
    const results = await Promise.all(
      texts.map(text => translateText(text, targetLanguage, sourceLanguage))
    );
    return results;
  } catch (error) {
    console.error('Batch translation error:', error);
    return texts;
  }
};

module.exports = { translateText, batchTranslate };