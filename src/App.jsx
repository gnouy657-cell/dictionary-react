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
  const [relatedConcepts, setRelatedConcepts] = useState(null)
  const [images, setImages] = useState([])
  const [imagesLoading, setImagesLoading] = useState(false)
  const [viewMode, setViewMode] = useState('simple')

  const searchWord = async (e) => {
    e.preventDefault()

    if (!word.trim()) {
      alert('Please enter a word to search!')
      return
    }

    setLoading(true)
    setSearchedWord(null)
    setSynonyms(null)
    setRelatedConcepts(null)
    setImages([])
    setError('')
    setViewMode('simple')

    try {
      const response = await axios.get(
        `${API_URL}/api/define`,
        {
          params: {
            word: word.trim()
          }
        }
      )

      const data = response.data

      // Remove duplicate definitions
      const uniqueDefinitions = (data.meanings || [])
        .filter((meaning, index, array) =>
          meaning.definition &&
          array.findIndex(item =>
            item.definition?.trim().toLowerCase() ===
            meaning.definition.trim().toLowerCase()
          ) === index
        )
        .map(meaning => ({
          partOfSpeech: meaning.partOfSpeech,
          definition: meaning.definition,
          example: meaning.example
        }))

      setSearchedWord({
        word: data.word,
        phonetic: data.phonetic || 'Phonetics not available',
        audio: data.phonetics?.find(item => item.audio)?.audio || null,
        definitions: uniqueDefinitions
      })

      try {
        const synonymResponse = await axios.get(
          `${API_URL}/api/synonyms`,
          {
            params: {
              word: word.trim()
            }
          }
        )

        setSynonyms(synonymResponse.data.synonyms)

      } catch (synonymError) {
        console.error('Synonym request failed:', synonymError)
        setSynonyms(null)
      }

      try {
        const relatedResponse = await axios.get(
          `${API_URL}/api/related`,
          {
            params: {
              word: word.trim()
            }
          }
        )

        setRelatedConcepts(relatedResponse.data.relatedConcepts)

      } catch (relatedError) {
        console.error('Related concepts request failed:', relatedError)
        setRelatedConcepts(null)
      }

      await searchImages(word.trim())

    } catch (error) {
      console.error('Dictionary search failed:', error)
      setError('Word not found! Please try another word.')

    } finally {
      setLoading(false)
    }
  }

  const playAudio = () => {
    if (!searchedWord?.word) return

    if (!('speechSynthesis' in window)) {
      alert('Your browser does not support speech playback.')
      return
    }

    window.speechSynthesis.cancel()

    const speech = new SpeechSynthesisUtterance(searchedWord.word)

    speech.lang = 'en-US'
    speech.rate = 0.85
    speech.pitch = 1

    const voices = window.speechSynthesis.getVoices()

    const englishVoice = voices.find(voice =>
      voice.lang.toLowerCase() === 'en-us'
    )

    if (englishVoice) {
      speech.voice = englishVoice
    }

    window.speechSynthesis.speak(speech)
  }

  const clearSearch = () => {
    setWord('')
    setSearchedWord(null)
    setSynonyms(null)
    setRelatedConcepts(null)
    setImages([])
    setImagesLoading(false)
    setError('')
    setViewMode('simple')
  }

  const searchImages = async (searchTerm) => {
    setImagesLoading(true)
    setImages([])

    try {
      const response = await axios.get(
        `${API_URL}/api/images`,
        {
          params: {
            word: searchTerm
          }
        }
      )

      setImages(response.data.images || [])

    } catch (error) {
      console.error('Image search failed:', error)
      setImages([])

    } finally {
      setImagesLoading(false)
    }
  }

  const definitions = Array.isArray(searchedWord?.definitions)
  ? searchedWord.definitions
  : [];

const displayedDefinitions =
  viewMode === 'simple'
    ? definitions.slice(0, 1)
    : definitions.slice(0, 3);

const displayedExamples =
  viewMode === 'simple'
    ? displayedDefinitions
    : definitions.slice(0, 3);

  return (
    <div className="container mt-5">

      <h1 className="text-center mb-3 main-title">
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
                <div className="mb-4">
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
                    {loading && (
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                        ></span>
                      )}
                  {loading ? 'Waking up our word library...' : 'Search'}
                  </button>

                  <button
                    type="button"
                    className="btn clear-button"
                    onClick={clearSearch}
                  >
                    Clear
                  </button>
                </div>
              </form>

              {error && (
                <p className="error-message">
                  {error}
                </p>
              )}

              {searchedWord && (
                <div className="dictionary-results mt-4">

                  <section
                    className={`magnifier-lens ${
                    viewMode === 'advanced' ? 'magnifier-advanced' : ''
                    }`}
                    >
                    <h2 className="searched-word">
                      {searchedWord.word}
                    </h2>
                    <p className="word-phonetics">
                      <strong>Phonetics:</strong>{' '}
                      {searchedWord.phonetic}
                    </p>

                    <div className="word-definitions">
                      <h5>Definitions</h5>
                      {displayedDefinitions.length > 0 ? (
                        displayedDefinitions.map((item, index) => (
                          <div
                            key={index}
                            className="definition-item"
                          >
                            <strong>{item.partOfSpeech}</strong>
                            <p>
                              {index + 1}. {item.definition}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted">
                          No definitions available.
                        </p>
                      )}
                    </div>
                  </section>
                  <div className="pronunciation-section">

                    <button
                      type="button"
                      className="btn btn-outline-success btn-sm pronunciation-button"
                      onClick={playAudio}
                      title="Play pronunciation"
                    >
                      🔊 Pronunciation
                    </button>
                  </div>
                  {/* Simple and Advanced tabs */}
                  <section className="dictionary-tabs-section">

                    <div
                      className="dictionary-tabs"
                      role="tablist"
                      aria-label="Dictionary viewing mode"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === 'simple'}
                        className={`dictionary-tab ${
                          viewMode === 'simple' ? 'active' : ''
                        }`}
                        onClick={() => setViewMode('simple')}
                      >
                        Simple
                      </button>

                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === 'advanced'}
                        className={`dictionary-tab ${
                          viewMode === 'advanced' ? 'active' : ''
                        }`}
                        onClick={() => setViewMode('advanced')}
                      >
                        Advanced
                      </button>

                    </div>

                    <p className="view-description">
                      {viewMode === 'simple'
                        ? 'Easy-to-understand meanings and examples.'
                        : 'Explore all available definitions and examples.'
                      }
                    </p>
                  </section>
                  <section className="examples-section">
                    <h5>Examples</h5>
                    {displayedExamples.some(item => item.example) ? (
                      <div className="examples-list">
                        {displayedExamples.map((item, index) => (
                          item.example && (
                            <div
                              className="example-item"
                              key={index}
                            >
                              <span className="example-number">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <p>{item.example}</p>
                            </div>
                          )
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">
                        No examples available.
                      </p>
                    )}
                  </section>
                  <section className="word-relationships-section">
                    <h5>Word Relationships</h5>
                    <div className="relationship-group">
                      <h6>Synonyms</h6>
                      {synonyms && synonyms.length > 0 ? (
                        <div className="relationship-tags">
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
                    <div className="relationship-group">
                      <h6>Related Concepts</h6>
                      {relatedConcepts && relatedConcepts.length > 0 ? (
                        <div className="relationship-tags">
                          {relatedConcepts.map((concept, index) => (
                            <span
                              key={index}
                              className="badge bg-success p-2"
                            >
                              {concept}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted">
                          No related concepts available.
                        </p>
                      )}
                    </div>
                  </section>
                  <section className="image-gallery-section">
                  <h5>Visual Exploration</h5>
                    {imagesLoading ? (
                      <p>Finding images...</p>
                    ) : images.length > 0 ? (
                      <div className="image-gallery">
                        {images.map((photo) => (
                          <div
                            className="image-item"
                            key={photo.id}
                          >
                            <img
                              src={photo.image}
                              alt={photo.alt || searchedWord.word}
                              loading="lazy"
                            />
                            <p className="image-credit">
                              Photo by{' '}
                              <a
                                href={photo.photographerUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {photo.photographer}
                              </a>

                              {' '}on{' '}

                              <a
                                href={photo.photoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Unsplash
                              </a>
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted">
                        No images available.
                      </p>
                    )}
                  </section>
                </div>
              )}
            </div>
          </div>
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
  )
}

export default App