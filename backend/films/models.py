from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Genre(models.Model):
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return self.name


class Film(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    video_url = models.URLField()
    duration_seconds = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(1800)],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='films',
    )
    genres = models.ManyToManyField(Genre, related_name='films')

    def __str__(self):
        return self.title

class Comment(models.Model):
    text = models.TextField(max_length=500)
    second = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    film = models.ForeignKey(
        Film,
        on_delete=models.CASCADE,
        related_name='comments',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='comments',
    )

    def __str__(self):
        return self.text

class Viewing(models.Model):
    last_second = models.PositiveIntegerField(default=0)
    started_at = models.DateTimeField(auto_now_add=True)
    last_seen_at = models.DateTimeField(auto_now=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    film = models.ForeignKey(
        Film,
        on_delete=models.CASCADE,
        related_name='viewings',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='viewings',
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'film'],
                name='one_viewing_per_user_and_film',
            ),
        ]

    def __str__(self):
        return f'{self.user} - {self.film}'

class ViewingEvent(models.Model):
    class EventType(models.TextChoices):
        STARTED = 'started', 'Started'
        PAUSED = 'paused', 'Paused'
        RESUMED = 'resumed', 'Resumed'
        FINISHED = 'finished', 'Finished'

    event_type = models.CharField(max_length=10, choices=EventType.choices)
    second = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    viewing = models.ForeignKey(
        Viewing,
        on_delete=models.CASCADE,
        related_name='events',
    )

    def __str__(self):
        return f'{self.event_type} at {self.second}s'