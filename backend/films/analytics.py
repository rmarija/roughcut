from datetime import timedelta
from itertools import pairwise

from django.db.models import Q
from django.utils import timezone

ABANDONED_AFTER = timedelta(seconds=30)
STEP_SECONDS = 10
CRITICAL_MIN_VIEWERS = 5
CRITICAL_MIN_SHARE = 0.15


def get_analytics(film):
    limit = timezone.now() - ABANDONED_AFTER
    still_watching = Q(finished_at=None, last_seen_at__gte=limit)

    viewings = film.viewings.exclude(still_watching)
    last_seconds = list(viewings.values_list('last_second', flat=True))
    finished = viewings.filter(finished_at__isnull=False).count()

    retention = [
        {
            'second': second,
            'viewers': sum(last >= second for last in last_seconds),
        }
        for second in range(0, film.duration_seconds + 1, STEP_SECONDS)
    ]

    return {
        'watching_now': film.viewings.filter(still_watching).count(),
        'finished': finished,
        'abandoned': len(last_seconds) - finished,
        'retention': retention,
        'critical_scenes': find_critical_scenes(retention),
    }


def find_critical_scenes(retention):
    scenes = []
    for current, following in pairwise(retention):
        left = current['viewers'] - following['viewers']
        if left < CRITICAL_MIN_VIEWERS:
            continue
        share = left / current['viewers']
        if share >= CRITICAL_MIN_SHARE:
            scenes.append({
                'second': current['second'],
                'left': left,
                'percent': round(share * 100),
            })
    return scenes