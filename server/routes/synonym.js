const express = require('express');
const axios = require('axios');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const word = req.query.word?.trim();

    if (!word) {
      return res.status(400).json({
        synonyms: null
      });
    }

    const response = await axios.get(
      'https://api.datamuse.com/words',
      {
        params: {
          rel_syn: word,
          max: 10
        },
        timeout: 10000
      }
    );

    const synonyms = [
      ...new Set(
        response.data
          .map(item => item.word)
          .filter(synonym =>
            synonym.toLowerCase() !== word.toLowerCase()
          )
      )
    ];

    res.json({
      word,
      synonyms: synonyms.length > 0 ? synonyms : null
    });

  } catch (error) {
    console.error('Datamuse API error:', error.message);

    res.status(502).json({
      word: req.query.word,
      synonyms: null,
      error: 'Unable to retrieve synonyms.'
    });
  }
});

module.exports = router;