from rest_framework import permissions

from accounts.models import User


class FilmPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method == 'POST':
            return request.user.role == User.Role.AUTHOR
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        is_owner = obj.author == request.user
        is_admin = request.user.role == User.Role.ADMIN
        return is_owner or is_admin

class GenrePermission(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.role == User.Role.ADMIN    

class CommentPermission(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        is_owner = obj.user == request.user
        is_admin = request.user.role == User.Role.ADMIN
        return is_owner or is_admin

class ViewingPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        is_author = view.film.author == request.user
        is_admin = request.user.role == User.Role.ADMIN
        return not is_author and not is_admin    

class AnalyticsPermission(permissions.BasePermission):
    def has_permission(self, request, view):
        is_author = view.film.author == request.user
        is_admin = request.user.role == User.Role.ADMIN
        return is_author or is_admin    