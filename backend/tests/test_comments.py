"""Tests for comment routes."""
import pytest


class TestAddComment:
    """Tests for POST /posts/<id>/comments."""

    def test_add_comment_authenticated(self, auth_client, sample_post):
        """Test adding a comment when logged in."""
        response = auth_client.post(f'/posts/{sample_post["id"]}/comments', json={
            'content': 'This is a test comment.'
        })
        assert response.status_code == 201
        assert response.json['content'] == 'This is a test comment.'
        assert 'author' in response.json

    def test_add_comment_not_authenticated(self, client, sample_post):
        """Test adding a comment when not logged in."""
        response = client.post(f'/posts/{sample_post["id"]}/comments', json={
            'content': 'This is a test comment.'
        })
        assert response.status_code == 401

    def test_add_comment_post_not_found(self, auth_client):
        """Test adding a comment to non-existent post."""
        response = auth_client.post('/posts/9999/comments', json={
            'content': 'This is a test comment.'
        })
        assert response.status_code == 404
