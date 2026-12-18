import pytest
from app import create_app, db
from models import User, Post, Comment


@pytest.fixture
def app():
    """Create application for testing."""
    app = create_app()
    app.config.update({
        'TESTING': True,
        'SQLALCHEMY_DATABASE_URI': 'sqlite:///:memory:',
        'SECRET_KEY': 'test-secret-key',
    })

    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()


@pytest.fixture
def client(app):
    """A test client for the app."""
    return app.test_client()


@pytest.fixture
def sample_user(app):
    """Create a sample user."""
    with app.app_context():
        user = User(username='test@example.com')
        user.set_password('password123')
        db.session.add(user)
        db.session.commit()
        return {'id': user.id, 'username': user.username, 'password': 'password123'}


@pytest.fixture
def sample_admin(app):
    """Create a sample admin user."""
    with app.app_context():
        admin = User(username='admin@example.com', is_admin=True)
        admin.set_password('adminpass')
        db.session.add(admin)
        db.session.commit()
        return {'id': admin.id, 'username': admin.username, 'password': 'adminpass'}


@pytest.fixture
def sample_post(app, sample_user):
    """Create a sample post."""
    with app.app_context():
        post = Post(
            title='Test Post',
            content='This is test content.',
            author_id=sample_user['id']
        )
        db.session.add(post)
        db.session.commit()
        return {'id': post.id, 'title': post.title, 'content': post.content}


@pytest.fixture
def auth_client(client, sample_user):
    """Return a logged-in test client."""
    client.post('/auth/login', json={
        'username': sample_user['username'],
        'password': sample_user['password']
    })
    return client


@pytest.fixture
def admin_client(client, sample_admin):
    """Return a logged-in admin test client."""
    client.post('/auth/login', json={
        'username': sample_admin['username'],
        'password': sample_admin['password']
    })
    return client
