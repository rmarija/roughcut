import { useViewingTracker } from '../hooks/useViewingTracker'
import './FilmPlayer.css'

function FilmPlayer({ film, tracked, videoRef, onFinished }) {
  const { videoProps, saveFailed } = useViewingTracker(
    film,
    tracked,
    videoRef,
    onFinished,
  )

  return (
    <section className="film-player">
      <video
        {...videoProps}
        ref={videoRef}
        src={film.video_url}
        controls
        playsInline
      />
      {tracked && (
        <p className="film-player-note">
          You can go back, but you can't skip ahead the first time you watch.
        </p>
      )}
      {saveFailed && (
        <p className="film-player-error" role="alert">
          Your progress isn't being saved. Check your connection.
        </p>
      )}
    </section>
  )
}

export default FilmPlayer