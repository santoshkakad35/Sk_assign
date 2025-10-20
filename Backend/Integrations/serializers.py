from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import NotionCredentials

User = get_user_model()

class IntegrationItemSerializer(serializers.Serializer):
    id = serializers.CharField()
    name = serializers.CharField()
    type = serializers.CharField()
    url = serializers.URLField(required=False, allow_blank=True)
    created_time = serializers.DateTimeField(required=False, allow_null=True)
    last_edited_time = serializers.DateTimeField(required=False, allow_null=True)
    properties = serializers.JSONField(required=False)

    def validate_id(self, value):
        if not value:
            raise serializers.ValidationError("Item id is required.")
        return value

class NotionCredentialsSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), required=False)

    class Meta:
        model = NotionCredentials
        fields = [
            "id", "user", "access_token", "bot_id", 
            "workspace_name", "workspace_icon", "workspace_id",
            "created_at", "updated_at"
        ]
        extra_kwargs = {
            "access_token": {"write_only": True, "required": False},
            "bot_id": {"required": False, "allow_null": True},
            "workspace_icon": {"required": False, "allow_null": True},
            "workspace_id": {"required": False, "allow_null": True},
            "created_at": {"read_only": True},
            "updated_at": {"read_only": True}
        }