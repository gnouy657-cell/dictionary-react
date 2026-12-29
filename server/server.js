const synonymRoutes = require('./routes/synonym.js');
const relatedRoutes = require('./routes/related.js');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/synonyms', synonymRoutes);
app.use('/api/related', relatedRoutes);

const PORT = process.env.PORT || 5000;
console.log(
  'FreeDict API key loaded:',
  Boolean(process.env.FREEDICT_API_KEY)
);
const FALLBACK_DICTIONARY_URL =
  'https://api.opendictionary.dev/api/v2/entries/en';

app.get('/api/define', async (req, res) => {
  const word = req.query.word?.trim();

  if (!word) {
    return res.status(400).json({ error: 'Please enter a word.' });
  }

  if (!process.env.SHECODES_API_KEY) {
    return res.status(500).json({ error: 'API key is not configured.' });
  }

  try {
    const response = await axios.get(
      'https://api.shecodes.io/dictionary/v1/define',
      {
        params: {
          word: word,
          key: process.env.SHECODES_API_KEY
        }
      }
    );

    const data = response.data;

    if (
      Array.isArray(data.meanings) &&
      data.meanings.some(item => item.definition)
    ) {
      console.log('Dictionary source: SheCodes');
      return res.json(data);
    }

    console.log('SheCodes returned no usable definitions. Trying fallback.');

  } catch (error) {
    console.log('SheCodes lookup failed. Trying fallback.');
  }
  // FreeDict fallback
  try {
    const response = await axios.get(
      `https://freedict.com/api/v1/words/${encodeURIComponent(word)}`,
      {
        params: {
          locale: 'en-US'
        },
        headers: {
          'X-API-Key': process.env.FREEDICT_API_KEY
        }
      }
    );

    const entry = response.data.data;

    const normalizedData = {
      word: entry.word || word,
      phonetic: entry.pronunciation_ipa || '',
      phonetics: [],

      meanings: (entry.definitions || []).map(definition => ({
        partOfSpeech: definition.pos,
        definition: definition.sense,
        example: ''
      }))
    };

    if (normalizedData.meanings.length > 0) {
      console.log('Dictionary source: FreeDict');
      return res.json(normalizedData);
    }

      } catch (error) {
    console.log('FreeDict error:', error.response?.status);
    console.log(error.response?.data || error.message);
    console.log('Trying Open Dictionary.');
  }
 
  try {
    const response = await axios.get(
      `${FALLBACK_DICTIONARY_URL}/${encodeURIComponent(word)}`
    );

    const entries = response.data;

    const normalizedData = {
      word: entries[0]?.word || word,
      phonetic: entries[0]?.phonetic || '',
      phonetics: entries[0]?.phonetics || [],

      meanings: entries.flatMap(entry =>
        (entry.meanings || []).flatMap(meaning =>
          (meaning.definitions || []).map(definition => ({
            partOfSpeech: meaning.partOfSpeech,
            definition: definition.definition,
            example: definition.example
          }))
        )
      )
    };

    if (normalizedData.meanings.length === 0) {
      return res.status(404).json({ error: 'Word not found.' });
    }

    console.log('Dictionary source: Open Dictionary API');
    return res.json(normalizedData);

  } catch (error) {
    console.error('Fallback dictionary error:', error.message);

    return res.status(404).json({
      error: 'Word not found in either dictionary.'
    });
  }
});

console.log('About to start Express server...');

// Unsplash image search route
app.get('/api/images', async (req, res) => {

  const word = req.query.word;

  if (!word || !word.trim()) {
    return res.status(400).json({
      error: 'A search word is required.'
    });
  }

  try {

    const response = await axios.get(
      'https://api.unsplash.com/search/photos',
      {
        headers: {
          Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
          'Accept-Version': 'v1'
        },

        params: {
          query: word.trim(),
          per_page: 3,
          orientation: 'landscape',
          content_filter: 'high'
        }
      }
    );

    const images = response.data.results.map(photo => {

      const photographerUrl = new URL(
        photo.user.links.html
      );

      photographerUrl.searchParams.set(
        'utm_source',
        'your_dictionary_app'
      );

      photographerUrl.searchParams.set(
        'utm_medium',
        'referral'
      );

      return {
        id: photo.id,
        image: photo.urls.small,
        alt: photo.alt_description || word,
        photographer: photo.user.name,
        photographerUrl: photographerUrl.toString(),
        photoUrl: photo.links.html
      };

    });

    res.json({ images });

  } catch (error) {

    console.error(
      'Unsplash API error:',
      error.response?.data || error.message
    );

    res.status(500).json({
      error: 'Unable to retrieve images.'
    });

  }

});

app.listen(PORT, () => {
  console.log(`Dictionary server running on port ${PORT}`);
});