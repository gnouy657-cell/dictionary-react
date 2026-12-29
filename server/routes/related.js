const express = require('express');
const axios = require('axios');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const word = req.query.word?.trim();

    if (!word) {
      return res.status(400).json({
        relatedConcepts: null
      });
    }

    const response = await axios.get(
      'https://api.datamuse.com/words',
      {
        params: {
          rel_trg: word,
          max: 10
        },
        timeout: 10000
      }
    );

    const relatedConcepts = [
      ...new Set(
        response.data
          .map(item => item.word)
          .filter(item =>
            item.toLowerCase() !== word.toLowerCase()
          )
      )
    ];

    res.json({
      word,
      relatedConcepts: relatedConcepts.length > 0
        ? relatedConcepts
        : null
    });

  } catch (error) {
    console.error('Related concepts API error:', error.message);

    res.status(502).json({
      word: req.query.word,
      relatedConcepts: null,
      error: 'Unable to retrieve related concepts.'
    });
  }
});

module.exports = router;