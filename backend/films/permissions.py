from rest_framework import permissions

from accounts.models import User

from .services import manages_film


class FilmPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method == 'POST':
            return request.user.role == User.Role.AUTHOR
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return manages_film(request.user, obj)


class GenrePermission(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.role == User.Role.ADMIN


class CommentPermission(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        is_owner = obj.user_id == request.user.id
        is_admin = request.user.role == User.Role.ADMIN
        return is_owner or is_admin


class ViewingPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        return not manages_film(request.user, view.film)


class AnalyticsPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        return manages_film(request.user, view.film)