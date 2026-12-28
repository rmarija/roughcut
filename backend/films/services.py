from django.utils import timezone

from accounts.models import User

from .models import ViewingEvent


def can_see_all_comments(user, film):
    if user.role == User.Role.ADMIN or film.author == user:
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
    viewing.save()


def finish_viewing(viewing):
    viewing.last_second = viewing.film.duration_seconds
    viewing.finished_at = timezone.now()
    viewing.save()