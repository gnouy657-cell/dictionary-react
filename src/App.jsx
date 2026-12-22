
import { useState } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [word, setWord] = useState('')
  const [searchedWord, setSearchedWord] = useState(null)
  const [loading, setLoading] = useState(false)

  const searchWord = async (e) => {
    e.preventDefault()

    if (!word.trim()) {
      alert('Please enter a word to search!')
      return
    }

    setLoading(true)
    setSearchedWord(null)

    try {
      const response = await axios.get(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.trim())}`
      )

      const data = response.data

      setSearchedWord({
         word: data[0].word,

         phonetic: data[0].phonetic ||
           data[0].phonetics.find(p => p.text)?.text ||
          'Phonetics not available',

      definitions: data[0].meanings.flatMap(meaning =>
        meaning.definitions.map(item => ({
          partOfSpeech: meaning.partOfSpeech,
          definition: item.definition
         }))
        )
      })

    } catch (error) {
      alert('Word not found! Please try another word.')
    } finally {
      setLoading(false)
    }
  }

  const clearSearch = () => {
    setWord('')
    setSearchedWord(null)
  }

  return (
    <div className="container mt-5">

      <h1 className="text-primary text-center mb-3">
        My Dictionary App
      </h1>

      <p className="lead text-center mb-4">
        Welcome to my dictionary application!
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
    {searchedWord && (
       <div className="alert alert-info mt-4 text-start">

         <h3 className="text-primary">
           {searchedWord.word}
          </h3>

    <p>
      <strong>Phonetics:</strong> {searchedWord.phonetic}
    </p>
    <hr />
    <h5 className="text-success">Definitions</h5>

    {searchedWord.definitions.map((item, index) => (
      <div key={index} className="mb-3">
        <strong>{item.partOfSpeech}</strong>
        <p>{index + 1}. {item.definition}</p>
      </div>
    ))}
  </div>
)}    
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App