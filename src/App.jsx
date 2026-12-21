import { useState } from 'react'
import './App.css'

function App() {
  return (
    <div className="container d-flex justify-content-center pt-5 mt-3">
      <div className="text-center">
        <h1 className="text-primary">My Dictionary App</h1>

        <p className="lead">
          Welcome to my dictionary application!
        </p>

        <button className="btn btn-success">
          Search
        </button>
      </div>
    </div>
  )
}

export default App