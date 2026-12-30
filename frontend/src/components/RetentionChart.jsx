import { useState } from 'react'
import { formatTime } from '../utils/formatTime'
import './RetentionChart.css'

function RetentionChart({ points, criticalScenes, onSelect }) {
  const [active, setActive] = useState(null)

  const lastSecond = points.at(-1).second
  const maxViewers = points[0].viewers
  const left = (second) => (second / lastSecond) * 100
  const top = (viewers) => 100 - (viewers / maxViewers) * 100

  const line = points
    .map((point) => `${left(point.second)},${top(point.viewers)}`)
    .join(' ')

  function findPoint(event) {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - box.left) / box.width
    const index = Math.round(ratio * (points.length - 1))
    return points[Math.min(Math.max(index, 0), points.length - 1)]
  }

  return (
    <div className="chart">
      <div className="chart-y">
        <span>{maxViewers}</span>
        <span>0</span>
      </div>

      <div
        className="chart-plot"
        onMouseMove={(event) => setActive(findPoint(event))}
        onMouseLeave={() => setActive(null)}
        onClick={(event) => onSelect(findPoint(event).second)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          role="img"
          aria-label={`Viewers still watching: ${maxViewers} at the start, ${points.at(-1).viewers} at the end.`}
        >
          <polygon className="chart-area" points={`0,100 ${line} 100,100`} />
          <polyline className="chart-line" points={line} />
        </svg>

        {criticalScenes.map((scene) => {
          const point = points.find((item) => item.second === scene.second)
          return (
            <span
              key={scene.second}
              className="chart-critical"
              style={{
                left: `${left(point.second)}%`,
                top: `${top(point.viewers)}%`,
              }}
            />
          )
        })}

        {active && (
          <>
            <span
              className="chart-cursor"
              style={{ left: `${left(active.second)}%` }}
            />
            <span
              className="chart-tooltip"
              style={{ left: `clamp(70px, ${left(active.second)}%, 100% - 70px)` }}
            >
              <strong>{active.viewers} watching</strong>
              <br />
              at {formatTime(active.second)}
            </span>
          </>
        )}
      </div>

      <div className="chart-x">
        <span>0:00</span>
        <span>{formatTime(Math.round(lastSecond / 2))}</span>
        <span>{formatTime(lastSecond)}</span>
      </div>
    </div>
  )
}

export default RetentionChart