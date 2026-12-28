import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from accounts.models import User
from films.models import Film, Viewing


class Command(BaseCommand):
    help = 'Creates 30 demo viewers for one film.'

    def add_arguments(self, parser):
        parser.add_argument('film_id', type=int)

    def handle(self, *args, **options):
        film = Film.objects.get(pk=options['film_id'])
        duration = film.duration_seconds
        weak_scene = int(duration * 0.65) // 10 * 10

        finished = [duration] * 12
        left_at_weak_scene = [weak_scene + random.randint(1, 9) for _ in range(10)]
        left_randomly = [random.randint(1, duration - 1) for _ in range(8)]
        last_seconds = finished + left_at_weak_scene + left_randomly

        an_hour_ago = timezone.now() - timedelta(hours=1)

        for number, last_second in enumerate(last_seconds, start=1):
            username = f'viewer_{number:02}'
            user, _ = User.objects.get_or_create(
                username=username,
                defaults={'email': f'{username}@example.com'},
            )
            Viewing.objects.update_or_create(
                user=user,
                film=film,
                defaults={
                    'last_second': last_second,
                    'finished_at': an_hour_ago if last_second == duration else None,
                },
            )

        film.viewings.filter(user__username__startswith='viewer_').update(
            last_seen_at=an_hour_ago,
        )
        self.stdout.write(f'Added 30 viewers. Weak scene: {weak_scene}s.')