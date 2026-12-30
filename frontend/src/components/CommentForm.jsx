import { useState } from 'react'
import api from '../api'
import { formatTime } from '../utils/formatTime'
import Button from './Button'
import InputField from './InputField'

function CommentForm({ film, videoRef, onAdded }) {
  const [text, setText] = useState('')
  const [second, setSecond] = useState(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function handleFocus() {
    videoRef.current.pause()
    const current = Math.floor(videoRef.current.currentTime)
    setSecond(Math.min(current, film.duration_seconds))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSending(true)
    setError('')
    try {
      const { data } = await api.post(`films/${film.id}/comments/`, {
        text,
        second,
      })
      onAdded(data)
      setText('')
      setSecond(null)
    } catch (error) {
      setError(
        error.response?.data?.text?.[0] ??
          'Your comment was not sent. Try again.',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <InputField
        label={
          second === null
            ? 'Add a comment'
            : `Your comment at ${formatTime(second)}`
        }
        name="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onFocus={handleFocus}
        placeholder="The film pauses while you write."
        maxLength={500}
        error={error}
        multiline
      />
      <Button type="submit" disabled={sending}>
        {sending ? 'Sending...' : 'Send comment'}
      </Button>
    </form>
  )
}

export default CommentForm