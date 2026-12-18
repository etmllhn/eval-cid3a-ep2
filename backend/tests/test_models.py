"""Tests for database models."""
import pytest
from models import User, Post, Comment


class TestUserModel:
    """Tests for User model."""

    def test_set_password(self, app):
        """Test password hashing."""
        with app.app_context():
            user = User(username='test@example.com')
            user.set_password('mypassword')
            assert user.password_hash is not None
            assert user.password_hash != 'mypassword'

    def test_check_password_correct(self, app):
        """Test password verification with correct password."""
        with app.app_context():
            user = User(username='test@example.com')
            user.set_password('mypassword')
            assert user.check_password('mypassword') is True

    def test_check_password_incorrect(self, app):
        """Test password verification with incorrect password."""
        with app.app_context():
            user = User(username='test@example.com')
            user.set_password('mypassword')
            assert user.check_password('wrongpassword') is False


class TestPostModel:
    """Tests for Post model."""

    def test_to_dict(self, app, sample_user):
        """Test post serialization."""
        with app.app_context():
            from app import db
            post = Post(
                title='Test Title',
                content='Test content here.',
                author_id=sample_user['id']
            )
            db.session.add(post)
            db.session.commit()

            data = post.to_dict()
            assert data['title'] == 'Test Title'
            assert data['content'] == 'Test content here.'
            assert data['author'] == sample_user['username']
            assert 'id' in data
            assert 'created_at' in data


class TestCommentModel:
    """Tests for Comment model."""

    def test_to_dict(self, app, sample_user, sample_post):
        """Test comment serialization."""
        with app.app_context():
            from app import db
            comment = Comment(
                content='This is a comment.',
                post_id=sample_post['id'],
                author_id=sample_user['id']
            )
            db.session.add(comment)
            db.session.commit()

            data = comment.to_dict()
            assert data['content'] == 'This is a comment.'
            assert data['author'] == sample_user['username']
            assert 'id' in data
            assert 'created_at' in data
