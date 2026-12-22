
import { useState } from 'react'
import './App.css'

function App() {

  const [word, setWord] = useState('')
  const [searchedWord, setSearchedWord] = useState('')
  const searchWord = (e) => {
    e.preventDefault()

    if (!word.trim()) {
      alert('Please enter a word to search!')
      return
    }

    setSearchedWord(word.trim())
    alert(`You are searching for the word: ${word.trim()}`)
  }

  const clearSearch = () => {
    setWord('')
    setSearchedWord('')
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
                  >
                    Search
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
                <div className="alert alert-info mt-4">

                  Last searched keyword:

                  <strong className="ms-2">
                    {searchedWord}
                  </strong>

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
