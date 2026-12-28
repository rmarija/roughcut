from rest_framework import serializers

from .models import Comment, Film, Genre, Viewing, ViewingEvent

END_TOLERANCE_SECONDS = 5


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

    def validate(self, attrs):
        if self.instance and self.instance.viewings.exists():
            for field in ['video_url', 'duration_seconds']:
                old_value = getattr(self.instance, field)
                if attrs.get(field, old_value) != old_value:
                    raise serializers.ValidationError({
                        field: 'This film already has viewers. Add a new film instead.',
                    })
        return attrs


class SecondInFilmMixin:
    def validate_second(self, value):
        duration = self.context['film'].duration_seconds
        if value > duration:
            raise serializers.ValidationError(
                f'This film ends at {duration} seconds.'
            )
        return value


class CommentSerializer(SecondInFilmMixin, serializers.ModelSerializer):
    user = serializers.SlugRelatedField(
        slug_field='username',
        read_only=True,
    )

    class Meta:
        model = Comment
        fields = ['id', 'user', 'second', 'text', 'created_at']


class ViewingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Viewing
        fields = ['id', 'last_second', 'started_at', 'finished_at']
        read_only_fields = ['finished_at']
        extra_kwargs = {'last_second': {'required': True}}


class ViewingEventSerializer(SecondInFilmMixin, serializers.ModelSerializer):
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

    def validate(self, attrs):
        if self.context['viewing'].finished_at:
            raise serializers.ValidationError('This viewing is already finished.')

        is_finished = attrs['event_type'] == ViewingEvent.EventType.FINISHED
        film_end = self.context['film'].duration_seconds - END_TOLERANCE_SECONDS
        if is_finished and attrs['second'] < film_end:
            raise serializers.ValidationError('The film is not over yet.')
        return attrs