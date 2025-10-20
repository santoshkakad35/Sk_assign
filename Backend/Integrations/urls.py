from django.urls import path
from .views import (
    AuthorizeNotionView,
    NotionOAuth2CallbackView,
    NotionItemsView,
)

urlpatterns = [
    # Part 1: OAuth Flow
    path('authorize/', AuthorizeNotionView.as_view(), name='notion-authorize'),
    path('oauth2callback/', NotionOAuth2CallbackView.as_view(), name='notion-callback'),
    
    # Part 2: Item Loading
    path('items/', NotionItemsView.as_view(), name='notion-items'),
]
