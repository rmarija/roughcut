from django.contrib import admin

from .models import Comment, Film, Genre, Viewing, ViewingEvent

admin.site.register([Genre, Film, Comment, Viewing, ViewingEvent])