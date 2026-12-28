const synonymRoutes = require('./routes/synonym.js');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/synonyms', synonymRoutes);

const PORT = process.env.PORT || 5000;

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

    console.log(JSON.stringify(response.data, null, 2));

    res.json(response.data);

  } catch (error) {
    console.error('Dictionary API error:', error.message);

    res.status(502).json({
      error: 'Unable to retrieve dictionary information.'
    });
  }
});

console.log('About to start Express server...');
app.listen(PORT, () => {
  console.log(`Dictionary server running on port ${PORT}`);
});