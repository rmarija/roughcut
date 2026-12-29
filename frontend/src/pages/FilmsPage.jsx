import { useEffect, useState } from 'react'
import api from '../api'
import FilmCard from '../components/FilmCard'
import './FilmsPage.css'

function FilmsPage() {
  const [films, setFilms] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    api
      .get('films/')
      .then((response) => {
        setFilms(response.data)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [])

  return (
    <main className="page">
      <h1>Films</h1>

      {status === 'loading' && <p>Loading films...</p>}
      {status === 'error' && (
        <p>Films could not be loaded. Refresh the page to try again.</p>
      )}
      {status === 'ready' && films.length === 0 && (
        <p>There are no films yet.</p>
      )}

      <div className="film-grid">
        {films.map((film) => (
          <FilmCard key={film.id} film={film} />
        ))}
      </div>
    </main>
  )
}

export default FilmsPage