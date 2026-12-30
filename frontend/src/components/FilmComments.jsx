import { useEffect, useState } from 'react'
import api from '../api'
import { useAuth } from '../auth/AuthContext'
import { formatTime } from '../utils/formatTime'
import Button from './Button'
import CommentForm from './CommentForm'
import './FilmComments.css'

function FilmComments({ film, seesAll, videoRef, onSelect }) {
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrent = true
    api
      .get(`films/${film.id}/comments/`)
      .then((response) => {
        if (isCurrent) setComments(response.data)
      })
      .catch(() => setError('Comments could not be loaded.'))
    return () => {
      isCurrent = false
    }
  }, [film.id, seesAll])

  function addComment(comment) {
    setComments((current) =>
      [...current, comment].sort((a, b) => a.second - b.second),
    )
  }

  async function deleteComment(id) {
    if (!window.confirm('Delete this comment?')) return
    setError('')
    try {
      await api.delete(`comments/${id}/`)
      setComments((current) => current.filter((item) => item.id !== id))
    } catch {
      setError('The comment was not deleted. Try again.')
    }
  }

  return (
    <section className="comments">
      <h2>Comments</h2>
      <CommentForm film={film} videoRef={videoRef} onAdded={addComment} />

      {!seesAll && (
        <p className="comments-note">
          You'll see what others wrote when you finish the film.
        </p>
      )}
      {error && (
        <p className="comments-error" role="alert">
          {error}
        </p>
      )}

      <ul className="comments-list">
        {comments.map((comment) => (
          <li key={comment.id} className="comment">
            <button
              type="button"
              className="comment-time"
              onClick={() => onSelect(comment.second)}
              aria-label={`Watch from ${formatTime(comment.second)}`}
            >
              {formatTime(comment.second)}
            </button>
            <div className="comment-body">
              <strong>{comment.user}</strong>
              <p>{comment.text}</p>
            </div>
            {(comment.user === user.username || user.role === 'admin') && (
              <Button
                variant="danger"
                onClick={() => deleteComment(comment.id)}
              >
                Delete
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FilmComments