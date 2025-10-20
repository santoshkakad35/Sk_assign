from django.db import models
from django.conf import settings

class NotionCredentials(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,  # Links to custom User model
        on_delete=models.CASCADE
    )
    token = models.TextField()
    access_token = models.CharField(max_length=255)
    bot_id = models.CharField(max_length=255)
    workspace_name = models.CharField(max_length=255, null=True, blank=True)
    workspace_icon = models.URLField(max_length=500, null=True, blank=True)
    workspace_id = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Notion Credentials for {getattr(self.user, 'username', 'Unknown')}"
