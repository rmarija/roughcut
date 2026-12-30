import { useEffect, useRef, useState } from 'react'
import api from '../api'

const SAVE_EVERY_MS = 5000

export function useViewingTracker(film, enabled, videoRef, onFinished) {
  const phase = useRef('idle')
  const furthest = useRef(0)
  const [saveFailed, setSaveFailed] = useState(false)

  const url = `films/${film.id}/viewing/`

  useEffect(() => {
    if (!enabled) return

    api
      .get(url)
      .then(({ data }) => {
        furthest.current = Math.max(furthest.current, data.last_second)
        if (data.finished_at) {
          phase.current = 'finished'
          onFinished(true)
        }
      })
      .catch(() => setSaveFailed(true))
  }, [enabled, url, onFinished])

  useEffect(() => {
    if (!enabled) return

    function saveProgress() {
      if (phase.current !== 'watching') return
      api
        .patch(url, { last_second: Math.floor(furthest.current) })
        .then(() => setSaveFailed(false))
        .catch(() => setSaveFailed(true))
    }

    const timer = setInterval(saveProgress, SAVE_EVERY_MS)
    return () => {
      clearInterval(timer)
      saveProgress()
    }
  }, [enabled, url])

  function currentSecond() {
    const second = Math.round(videoRef.current.currentTime)
    return Math.min(second, film.duration_seconds)
  }

  function sendEvent(eventType) {
    return api.post(`${url}events/`, {
      event_type: eventType,
      second: currentSecond(),
    })
  }

  function reportFailure() {
    setSaveFailed(true)
  }

  async function handlePlay() {
    if (!enabled) return
    if (phase.current === 'watching') {
      sendEvent('resumed').catch(reportFailure)
      return
    }
    if (phase.current !== 'idle') return

    const startedAt = videoRef.current.currentTime
    phase.current = 'starting'
    try {
      const { data } = await api.post(url)
      if (data.finished_at) {
        phase.current = 'finished'
        onFinished(true)
        return
      }
      furthest.current = Math.max(furthest.current, data.last_second)
      if (startedAt < 1 && data.last_second > startedAt) {
        videoRef.current.currentTime = data.last_second
      }
      phase.current = 'watching'
    } catch {
      phase.current = 'idle'
      reportFailure()
    }
  }

  function handlePause() {
    if (phase.current === 'watching' && !videoRef.current.ended) {
      sendEvent('paused').catch(reportFailure)
    }
  }

  function handleTimeUpdate() {
    if (!videoRef.current.seeking) {
      furthest.current = Math.max(
        furthest.current,
        videoRef.current.currentTime,
      )
    }
  }

  function handleSeeking() {
    const canSkip = !enabled || phase.current === 'finished'
    if (!canSkip && videoRef.current.currentTime > furthest.current + 1) {
      videoRef.current.currentTime = furthest.current
    }
  }

  async function handleEnded() {
    if (phase.current !== 'watching') return
    try {
      await sendEvent('finished')
      phase.current = 'finished'
      setSaveFailed(false)
      onFinished(true)
    } catch {
      reportFailure()
    }
  }

  return {
    saveFailed,
    videoProps: {
      onPlay: handlePlay,
      onPause: handlePause,
      onTimeUpdate: handleTimeUpdate,
      onSeeking: handleSeeking,
      onEnded: handleEnded,
    },
  }
}