from rest_framework import serializers

from .models import Comment, Film, Genre, Viewing, ViewingEvent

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

class CommentSerializer(serializers.ModelSerializer):
    user = serializers.SlugRelatedField(
        slug_field='username',
        read_only=True,
    )

    class Meta:
        model = Comment
        fields = ['id', 'user', 'second', 'text', 'created_at']

    def validate_second(self, value):
        film = self.context['film']
        if value > film.duration_seconds:
            raise serializers.ValidationError(
                f'This film ends at {film.duration_seconds} seconds.'
            )
        return value

class ViewingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Viewing
        fields = ['id', 'last_second', 'started_at', 'finished_at']
        read_only_fields = ['finished_at']
        extra_kwargs = {'last_second': {'required': True}}


class ViewingEventSerializer(serializers.ModelSerializer):
    event_type = serializers.ChoiceField(
        choices=[
            ViewingEvent.EventType.PAUSED,
            ViewingEvent.EventType.RESUMED,
            ViewingEvent.EventType.FINISHED,
        ],
    )

    class Meta:
        model = ViewingEvent
        fields = ['id', 'event_type', 'second', 'created_at']