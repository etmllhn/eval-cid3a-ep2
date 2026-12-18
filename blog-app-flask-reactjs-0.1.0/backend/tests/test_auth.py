"""Tests for authentication routes."""
import pytest


class TestRegister:
    """Tests for POST /auth/register."""

    def test_register_valid(self, client):
        """Test successful registration."""
        response = client.post('/auth/register', json={
            'username': 'newuser@example.com',
            'password': 'password123'
        })
        assert response.status_code == 201
        assert response.json['message'] == 'User registered'

    def test_register_duplicate_email(self, client, sample_user):
        """Test registration with existing email."""
        response = client.post('/auth/register', json={
            'username': sample_user['username'],
            'password': 'password123'
        })
        assert response.status_code == 400
        assert 'already exists' in response.json['error']

    def test_register_invalid_email(self, client):
        """Test registration with invalid email format."""
        response = client.post('/auth/register', json={
            'username': 'notanemail',
            'password': 'password123'
        })
        assert response.status_code == 400
        assert 'Invalid email' in response.json['error']


class TestLogin:
    """Tests for POST /auth/login."""

    def test_login_valid(self, client, sample_user):
        """Test successful login."""
        response = client.post('/auth/login', json={
            'username': sample_user['username'],
            'password': sample_user['password']
        })
        assert response.status_code == 200
        assert response.json['user']['username'] == sample_user['username']

    def test_login_invalid_password(self, client, sample_user):
        """Test login with wrong password."""
        response = client.post('/auth/login', json={
            'username': sample_user['username'],
            'password': 'wrongpassword'
        })
        assert response.status_code == 401
        assert 'Invalid credentials' in response.json['error']

    def test_login_invalid_username(self, client):
        """Test login with non-existent user."""
        response = client.post('/auth/login', json={
            'username': 'nonexistent@example.com',
            'password': 'password123'
        })
        assert response.status_code == 401


class TestLogout:
    """Tests for POST /auth/logout."""

    def test_logout(self, auth_client):
        """Test successful logout."""
        response = auth_client.post('/auth/logout')
        assert response.status_code == 200
        assert response.json['message'] == 'Logged out'


class TestCurrentUser:
    """Tests for GET /auth/me."""

    def test_get_current_user_authenticated(self, auth_client, sample_user):
        """Test getting current user when logged in."""
        response = auth_client.get('/auth/me')
        assert response.status_code == 200
        assert response.json['username'] == sample_user['username']

    def test_get_current_user_not_authenticated(self, client):
        """Test getting current user when not logged in."""
        response = client.get('/auth/me')
        assert response.status_code == 200
        assert response.json is None
