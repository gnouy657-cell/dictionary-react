import { useState } from 'react'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function App() {
  const [word, setWord] = useState('')
  const [searchedWord, setSearchedWord] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [synonyms, setSynonyms] = useState(null)

  const searchWord = async (e) => {
    e.preventDefault()

    if (!word.trim()) {
      alert('Please enter a word to search!')
      return
    }

    setLoading(true)
    setSearchedWord(null)
    setSynonyms(null)
    setError('')

    try {
      const response = await axios.get(
        `${API_URL}/api/define`,
        {
          params: {
            word: word.trim(),
          },
        }
      );

      const data = response.data

      setSearchedWord({
  word: data.word,
  phonetic: data.phonetic || 'Phonetics not available',
  audio: data.phonetics?.find(item => item.audio)?.audio || null,

  definitions: data.meanings
    .filter((meaning, index, array) => {
      const previousOfSameType = array
        .slice(0, index)
        .filter(item => item.partOfSpeech === meaning.partOfSpeech);

      return previousOfSameType.length < 2;
    })
    .map(meaning => ({
      partOfSpeech: meaning.partOfSpeech,
      definition: meaning.definition,
      example: meaning.example
    }))
})

      try {
        const synonymResponse = await axios.get(
          `${API_URL}/api/synonyms`,
          {
            params: {
              word: word.trim()
            }
          }
        );

        setSynonyms(synonymResponse.data.synonyms);

      } catch (synonymError) {
        console.error('Synonym request failed:', synonymError);
        setSynonyms(null);
      }

    } catch (error) {
      setError('Word not found! Please try another word.')
    } finally {
      setLoading(false)
    }
  }

     const playAudio = () => {
  if (!searchedWord?.word) return;

  if (!('speechSynthesis' in window)) {
    alert('Your browser does not support speech playback.');
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(searchedWord.word);

  speech.lang = 'en-US';
  speech.rate = 0.85;
  speech.pitch = 1;

  const voices = window.speechSynthesis.getVoices();

  const englishVoice = voices.find(voice =>
    voice.lang.toLowerCase() === 'en-us'
  );

  if (englishVoice) {
    speech.voice = englishVoice;
  }

  window.speechSynthesis.speak(speech);
};
 
  const clearSearch = () => {
    setWord('')
    setSearchedWord(null)
    setSynonyms(null)
    setError('')
  }

  return (
    <div className="container mt-5">

      <h1 className="text-primary text-center mb-3">
        Explore the World of Words
      </h1>

      <p className="lead text-center mb-4">
        Meaning & Usage
      </p>

      <div className="row justify-content-center">
        <div className="col-md-7 col-lg-6">
          <div className="card shadow p-4">
            <div className="card-body text-center">

              <form onSubmit={searchWord}>
                <div className="mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter a word..."
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                  />
                </div>

                <div className="d-flex justify-content-center gap-2">

                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={loading}
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={clearSearch}
                  >
                    Clear
                  </button>

                </div>
              </form>

              {error && (
                <p className="error-message">{error}</p>
              )}

              {searchedWord && (
                <div className="alert alert-info mt-4 text-start">

                  <div className="d-flex align-items-center gap-2">
  <h3 className="text-primary mb-0">
    {searchedWord.word}
  </h3>

  <button
    type="button"
    className="btn btn-outline-success btn-sm"
    onClick={playAudio}
    title="Play pronunciation"
  >
    🔊
  </button>
</div>

                  <p>
                    <strong>Phonetics:</strong> {searchedWord.phonetic}
                  </p>

                  <hr />

                  <h5 className="text-success">Definitions</h5>

                  {searchedWord.definitions.map((item, index) => (
                    <div key={index} className="mb-3">
                      <strong>{item.partOfSpeech}</strong>

                      <p>
                        {index + 1}. {item.definition}
                      </p>

                      {item.example && (
                        <p>
                          <strong>Example:</strong> {item.example}
                        </p>
                      )}
                    </div>
                  ))}

                  <hr />

                  <h5 className="text-success">Synonyms</h5>

                  {synonyms && synonyms.length > 0 ? (
                    <div className="d-flex flex-wrap gap-2">
                      {synonyms.map((synonym, index) => (
                        <span
                          key={index}
                          className="badge bg-success p-2"
                        >
                          {synonym}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted">
                      No synonyms available.
                    </p>
                  )}

                </div>
              )}

            </div>
          </div>

          <footer className="app-footer">
            Coded with care by Brooke Thao · Open source on{' '}
            <a
              href="https://github.com/gnouy657-cell/dictionary-react"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            {' '}· Hosted on{' '}
            <a
              href="https://dictionary-react-znu4.onrender.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Render
            </a>
          </footer>

        </div>
      </div>
    </div>
  )
}

export default App
