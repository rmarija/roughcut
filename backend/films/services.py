from accounts.models import User


def can_see_all_comments(user, film):
    if user.role == User.Role.ADMIN or film.author == user:
        return True
    return film.viewings.filter(user=user, finished_at__isnull=False).exists()