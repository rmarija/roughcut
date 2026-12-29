import { Link } from 'react-router-dom'
import { formatTime } from '../utils/formatTime'
import './FilmCard.css'

function FilmCard({ film }) {
  const previewSecond = Math.round(film.duration_seconds * 0.2)

  return (
    <Link to={`/films/${film.id}`} className="film-card">
      <div className="film-card-preview">
        <video
          src={`${film.video_url}#t=${previewSecond}`}
          preload="metadata"
          muted
          playsInline
          tabIndex={-1}
          aria-hidden="true"
        />
        <span className="film-card-time">
          {formatTime(film.duration_seconds)}
        </span>
      </div>
      <h2 className="film-card-title">{film.title}</h2>
      <p className="film-card-details">
        {film.author} · {film.genres.join(', ')}
      </p>
    </Link>
  )
}

export default FilmCard