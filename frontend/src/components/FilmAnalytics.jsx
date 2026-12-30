import { useEffect, useState } from 'react'
import api from '../api'
import { formatTime } from '../utils/formatTime'
import Button from './Button'
import RetentionChart from './RetentionChart'
import './FilmAnalytics.css'

const REFRESH_EVERY_MS = 10000

function FilmAnalytics({ filmId, onSelect }) {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    function load() {
      api
        .get(`films/${filmId}/analytics/`)
        .then((response) => {
          setData(response.data)
          setFailed(false)
        })
        .catch(() => setFailed(true))
    }

    load()
    const timer = setInterval(load, REFRESH_EVERY_MS)
    return () => clearInterval(timer)
  }, [filmId])

  if (!data) {
    return <p>{failed ? 'Results could not be loaded.' : 'Loading results...'}</p>
  }

  const hasResults =
    data.finished + data.abandoned > 0 && data.retention.length > 1

  return (
    <section className="analytics">
      <h2>Where viewers leave</h2>
      <p className="analytics-summary">
        <strong>{data.finished}</strong> finished ·{' '}
        <strong>{data.abandoned}</strong> left early ·{' '}
        <strong>{data.watching_now}</strong> watching now
      </p>

      {hasResults ? (
        <RetentionChart
          points={data.retention}
          criticalScenes={data.critical_scenes}
          onSelect={onSelect}
        />
      ) : (
        <p>No results yet. They appear when someone finishes or leaves.</p>
      )}

      {data.critical_scenes.map((scene) => (
        <div key={scene.second} className="analytics-scene">
          <p>
            <strong>{scene.left} viewers</strong> left around{' '}
            {formatTime(scene.second)}, {scene.percent}% of those watching.
          </p>
          <Button variant="secondary" onClick={() => onSelect(scene.second)}>
            Watch this scene
          </Button>
        </div>
      ))}
    </section>
  )
}

export default FilmAnalytics