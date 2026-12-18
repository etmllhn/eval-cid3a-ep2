"""Tests for post routes."""
import pytest


class TestGetPosts:
    """Tests for GET /posts."""

    def test_get_posts_empty(self, client):
        """Test getting posts when none exist."""
        response = client.get('/posts')
        assert response.status_code == 200
        assert response.json == []

    def test_get_posts_with_data(self, client, sample_post):
        """Test getting posts when posts exist."""
        response = client.get('/posts')
        assert response.status_code == 200
        assert len(response.json) == 1
        assert response.json[0]['title'] == sample_post['title']


class TestCreatePost:
    """Tests for POST /posts."""

    def test_create_post_authenticated(self, auth_client):
        """Test creating a post when logged in."""
        response = auth_client.post('/posts', json={
            'title': 'New Post',
            'content': 'Post content here.'
        })
        assert response.status_code == 201
        assert response.json['title'] == 'New Post'

    def test_create_post_not_authenticated(self, client):
        """Test creating a post when not logged in."""
        response = client.post('/posts', json={
            'title': 'New Post',
            'content': 'Post content here.'
        })
        assert response.status_code == 401


class TestGetPost:
    """Tests for GET /posts/<id>."""

    def test_get_post_exists(self, client, sample_post):
        """Test getting a specific post."""
        response = client.get(f'/posts/{sample_post["id"]}')
        assert response.status_code == 200
        assert response.json['title'] == sample_post['title']
        assert 'comments' in response.json

    def test_get_post_not_found(self, client):
        """Test getting a non-existent post."""
        response = client.get('/posts/9999')
        assert response.status_code == 404


class TestUpdatePost:
    """Tests for PUT /posts/<id>."""

    def test_update_own_post(self, auth_client, sample_post):
        """Test updating own post."""
        response = auth_client.put(f'/posts/{sample_post["id"]}', json={
            'title': 'Updated Title',
            'content': 'Updated content.'
        })
        assert response.status_code == 200
        assert response.json['title'] == 'Updated Title'

    def test_update_post_not_authenticated(self, client, sample_post):
        """Test updating post when not logged in."""
        response = client.put(f'/posts/{sample_post["id"]}', json={
            'title': 'Updated Title'
        })
        assert response.status_code == 401

    def test_update_other_user_post(self, app, client, sample_post):
        """Test updating another user's post."""
        # Create another user and log in
        with app.app_context():
            from app import db
            from models import User
            other_user = User(username='other@example.com')
            other_user.set_password('password')
            db.session.add(other_user)
            db.session.commit()

        client.post('/auth/login', json={
            'username': 'other@example.com',
            'password': 'password'
        })

        response = client.put(f'/posts/{sample_post["id"]}', json={
            'title': 'Hacked Title'
        })
        assert response.status_code == 403

    def test_admin_can_update_any_post(self, admin_client, sample_post):
        """Test admin can update any post."""
        response = admin_client.put(f'/posts/{sample_post["id"]}', json={
            'title': 'Admin Updated'
        })
        assert response.status_code == 200
        assert response.json['title'] == 'Admin Updated'


class TestDeletePost:
    """Tests for DELETE /posts/<id>."""

    def test_delete_post_as_admin(self, admin_client, sample_post):
        """Test admin can delete posts."""
        response = admin_client.delete(f'/posts/{sample_post["id"]}')
        assert response.status_code == 200
        assert 'deleted' in response.json['message']

    def test_delete_post_not_admin(self, auth_client, sample_post):
        """Test non-admin cannot delete posts."""
        response = auth_client.delete(f'/posts/{sample_post["id"]}')
        assert response.status_code == 403

    def test_delete_post_not_authenticated(self, client, sample_post):
        """Test unauthenticated user cannot delete posts."""
        response = client.delete(f'/posts/{sample_post["id"]}')
        assert response.status_code == 401
