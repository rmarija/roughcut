from rest_framework import serializers

from .models import Film, Genre

class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'name']


class FilmSerializer(serializers.ModelSerializer):
    author = serializers.SlugRelatedField(
        slug_field='username',
        read_only=True,
    )
    genres = serializers.SlugRelatedField(
        slug_field='name',
        queryset=Genre.objects.all(),
        many=True,
        allow_empty=False,
    )

    class Meta:
        model = Film
        fields = [
            'id',
            'title',
            'description',
            'video_url',
            'duration_seconds',
            'author',
            'genres',
            'created_at',
        ]