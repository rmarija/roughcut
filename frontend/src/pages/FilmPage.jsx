import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../auth/AuthContext'
import FilmAnalytics from '../components/FilmAnalytics'
import FilmComments from '../components/FilmComments'
import FilmPlayer from '../components/FilmPlayer'
import { formatTime } from '../utils/formatTime'
import './FilmPage.css'

function FilmPage() {
  const { filmId } = useParams()
  const { user } = useAuth()
  const [film, setFilm] = useState(null)
  const [error, setError] = useState('')
  const [finished, setFinished] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    api
      .get(`films/${filmId}/`)
      .then((response) => setFilm(response.data))
      .catch((error) => {
        setError(
          error.response?.status === 404
            ? 'This film does not exist.'
            : 'The film could not be loaded. Refresh the page to try again.',
        )
      })
  }, [filmId])

  if (error) {
    return (
      <main className="page">
        <p>{error}</p>
        <Link to="/films" className="text-link">
          Back to films
        </Link>
      </main>
    )
  }

  if (!film) return <p className="page">Loading film...</p>

  const managesFilm = user.role === 'admin' || user.username === film.author

  function showScene(second) {
    videoRef.current.currentTime = second
    videoRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  return (
    <main className="page film-page">
      <FilmPlayer
        film={film}
        tracked={!managesFilm}
        videoRef={videoRef}
        onFinished={setFinished}
      />
      <header>
        <h1>{film.title}</h1>
        <p className="film-page-details">
          {film.author} · {film.genres.join(', ')} ·{' '}
          {formatTime(film.duration_seconds)}
        </p>
      </header>
      {film.description && <p>{film.description}</p>}
      {managesFilm && (
        <FilmAnalytics filmId={film.id} onSelect={showScene} />
      )}
      <FilmComments
        film={film}
        seesAll={managesFilm || finished}
        videoRef={videoRef}
        onSelect={showScene}
      />
    </main>
  )
}

export default FilmPage