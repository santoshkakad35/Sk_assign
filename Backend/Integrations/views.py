import base64
import httpx
from django.conf import settings
from django.contrib.auth import get_user_model
from django.shortcuts import redirect
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from urllib.parse import urlencode
from .models import NotionCredentials
from .serializers import IntegrationItemSerializer

User = get_user_model()

NOTION_AUTH_URL = "https://api.notion.com/v1/oauth/authorize"
NOTION_TOKEN_URL = "https://api.notion.com/v1/oauth/token"
NOTION_SEARCH_URL = "https://api.notion.com/v1/search"

def get_items_notion(access_token: str):
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
        "Notion-Version": "2022-06-28",
    }
    
    response = httpx.post(NOTION_SEARCH_URL, headers=headers)
    response.raise_for_status()

    results = response.json().get("results", [])
    items = []

    for item in results:
        item_type = item.get("object")
        properties = item.get("properties", {})

        name = "Untitled"
        title_property = item.get("title", [])
        if title_property and isinstance(title_property, list):
            if title_property and title_property[0].get("plain_text"):
                name = title_property[0].get("plain_text", "Untitled")
        elif "title" in properties and properties["title"].get("title"):
            name = properties["title"]["title"][0].get("plain_text", "Untitled")
        elif "Name" in properties and properties["Name"].get("title"):
            name = properties["Name"]["title"][0].get("plain_text", "Untitled")

        items.append({
            "id": item.get("id"),
            "name": name,
            "type": item_type,
            "url": item.get("url"),
            "created_time": item.get("created_time"),
            "last_edited_time": item.get("last_edited_time"),
            "properties": properties,
        })

    return items

class AuthorizeNotionView(APIView):
    def get(self, request, *args, **kwargs):
        auth_params = {
            "client_id": settings.NOTION_CLIENT_ID,
            "redirect_uri": settings.NOTION_REDIRECT_URI,
            "response_type": "code",
            "owner": "user",
        }
        
        authorization_url = f"{NOTION_AUTH_URL}?{urlencode(auth_params)}"
        return redirect(authorization_url)

class NotionOAuth2CallbackView(APIView):
    def get(self, request, *args, **kwargs):
        code = request.query_params.get("code")
        if not code:
            return Response(
                {"error": "Authorization code not provided."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        auth_string = f"{settings.NOTION_CLIENT_ID}:{settings.NOTION_CLIENT_SECRET}"
        encoded_auth = base64.b64encode(auth_string.encode("utf-8")).decode("utf-8")

        headers = {
            "Authorization": f"Basic {encoded_auth}",
            "Content-Type": "application/json",
        }
        payload = {
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": settings.NOTION_REDIRECT_URI,
        }

        try:
            with httpx.Client() as client:
                response = client.post(NOTION_TOKEN_URL, headers=headers, json=payload)
                response.raise_for_status()
                token_data = response.json()

                user, _ = User.objects.get_or_create(username="test_user")

                NotionCredentials.objects.update_or_create(
                    user=user,
                    defaults={
                        "token": token_data.get("access_token"),
                        "access_token": token_data.get("access_token"),
                        "bot_id": token_data.get("bot_id"),
                        "workspace_name": token_data.get("workspace_name"),
                        "workspace_icon": token_data.get("workspace_icon"),
                        "workspace_id": token_data.get("workspace_id"),
                    },
                )

                return redirect("http://localhost:3000/integration")

        except httpx.HTTPStatusError as e:
            return Response(
                {
                    "error": "Failed to retrieve access token from Notion.",
                    "details": str(e),
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class NotionItemsView(APIView):
    def get(self, request, *args, **kwargs):
        try:
            user = User.objects.get(username="test_user")
            credentials = NotionCredentials.objects.get(user=user)
        except (User.DoesNotExist, NotionCredentials.DoesNotExist):
            return Response(
                {"error": "Notion credentials not found. Please authenticate first."},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            items_data = get_items_notion(credentials.access_token)
            serializer = IntegrationItemSerializer(data=items_data, many=True)
            serializer.is_valid(raise_exception=True)
            return Response({"items": serializer.data})

        except httpx.HTTPStatusError as e:
            return Response(
                {"error": "Failed to fetch items from Notion.", "details": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except Exception as e:
            return Response(
                {"error": "An unexpected error occurred.", "details": str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )