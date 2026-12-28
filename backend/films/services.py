from django.utils import timezone

from accounts.models import User

from .models import Viewing, ViewingEvent


def manages_film(user, film):
    return film.author_id == user.id or user.role == User.Role.ADMIN


def can_see_all_comments(user, film):
    if manages_film(user, film):
        return True
    return film.viewings.filter(user=user, finished_at__isnull=False).exists()


def start_viewing(user, film):
    viewing, created = film.viewings.get_or_create(user=user)
    if created:
        viewing.events.create(
            event_type=ViewingEvent.EventType.STARTED,
            second=0,
        )
    return viewing


def save_progress(viewing, second):
    second = min(second, viewing.film.duration_seconds)
    viewing.last_second = max(viewing.last_second, second)
    Viewing.objects.filter(pk=viewing.pk, finished_at=None).update(
        last_second=viewing.last_second,
        last_seen_at=timezone.now(),
    )


def finish_viewing(viewing):
    now = timezone.now()
    Viewing.objects.filter(pk=viewing.pk, finished_at=None).update(
        last_second=viewing.film.duration_seconds,
        last_seen_at=now,
        finished_at=now,
    )