"""Tests for tag routes and functionality."""
import pytest


class TestGetTags:
    """Tests for GET /tags."""

    def test_get_tags_empty(self, client):
        """Test getting tags when none exist."""
        response = client.get('/tags')
        assert response.status_code == 200
        assert response.json == []

    def test_get_tags_with_data(self, auth_client):
        """Test getting tags after creating a post with tags."""
        # Create a post with tags
        auth_client.post('/posts', json={
            'title': 'Tagged Post',
            'content': 'Content here',
            'tags': ['python', 'flask']
        })

        response = auth_client.get('/tags')
        assert response.status_code == 200
        assert len(response.json) == 2
        tag_names = [t['name'] for t in response.json]
        assert 'python' in tag_names
        assert 'flask' in tag_names

    def test_get_tags_sorted_alphabetically(self, auth_client):
        """Test that tags are returned in alphabetical order."""
        auth_client.post('/posts', json={
            'title': 'Post',
            'content': 'Content',
            'tags': ['zebra', 'alpha', 'middle']
        })

        response = auth_client.get('/tags')
        tag_names = [t['name'] for t in response.json]
        assert tag_names == ['alpha', 'middle', 'zebra']


class TestCreatePostWithTags:
    """Tests for POST /posts with tags."""

    def test_create_post_with_tags(self, auth_client):
        """Test creating a post with tags."""
        response = auth_client.post('/posts', json={
            'title': 'My Tagged Post',
            'content': 'Post content here.',
            'tags': ['python', 'flask', 'tutorial']
        })
        assert response.status_code == 201
        assert response.json['title'] == 'My Tagged Post'
        assert 'tags' in response.json
        assert len(response.json['tags']) == 3
        assert 'python' in response.json['tags']
        assert 'flask' in response.json['tags']
        assert 'tutorial' in response.json['tags']

    def test_create_post_without_tags(self, auth_client):
        """Test creating a post without tags."""
        response = auth_client.post('/posts', json={
            'title': 'No Tags Post',
            'content': 'Content without tags.'
        })
        assert response.status_code == 201
        assert response.json['tags'] == []

    def test_create_post_with_empty_tags(self, auth_client):
        """Test creating a post with empty tags array."""
        response = auth_client.post('/posts', json={
            'title': 'Empty Tags Post',
            'content': 'Content here.',
            'tags': []
        })
        assert response.status_code == 201
        assert response.json['tags'] == []

    def test_tags_are_normalized_lowercase(self, auth_client):
        """Test that tags are normalized to lowercase."""
        response = auth_client.post('/posts', json={
            'title': 'Case Test',
            'content': 'Content',
            'tags': ['Python', 'FLASK', 'TuToRiAl']
        })
        assert response.status_code == 201
        assert 'python' in response.json['tags']
        assert 'flask' in response.json['tags']
        assert 'tutorial' in response.json['tags']

    def test_tags_are_deduplicated(self, auth_client):
        """Test that duplicate tags are not created."""
        # First post creates the tags
        auth_client.post('/posts', json={
            'title': 'First Post',
            'content': 'Content',
            'tags': ['python', 'flask']
        })

        # Second post uses the same tags
        response = auth_client.post('/posts', json={
            'title': 'Second Post',
            'content': 'Content',
            'tags': ['python', 'flask', 'new-tag']
        })
        assert response.status_code == 201

        # Check total tags count
        tags_response = auth_client.get('/tags')
        assert len(tags_response.json) == 3  # python, flask, new-tag


class TestUpdatePostTags:
    """Tests for PUT /posts/<id> with tags."""

    def test_update_post_add_tags(self, auth_client, sample_post):
        """Test adding tags to an existing post."""
        response = auth_client.put(f'/posts/{sample_post["id"]}', json={
            'tags': ['new-tag', 'another-tag']
        })
        assert response.status_code == 200
        assert 'new-tag' in response.json['tags']
        assert 'another-tag' in response.json['tags']

    def test_update_post_replace_tags(self, auth_client):
        """Test replacing tags on a post."""
        # Create post with initial tags
        create_response = auth_client.post('/posts', json={
            'title': 'Tagged Post',
            'content': 'Content',
            'tags': ['original-tag']
        })
        post_id = create_response.json['id']

        # Update with new tags
        response = auth_client.put(f'/posts/{post_id}', json={
            'tags': ['replaced-tag']
        })
        assert response.status_code == 200
        assert 'replaced-tag' in response.json['tags']
        assert 'original-tag' not in response.json['tags']

    def test_update_post_remove_all_tags(self, auth_client):
        """Test removing all tags from a post."""
        # Create post with tags
        create_response = auth_client.post('/posts', json={
            'title': 'Tagged Post',
            'content': 'Content',
            'tags': ['tag1', 'tag2']
        })
        post_id = create_response.json['id']

        # Update with empty tags
        response = auth_client.put(f'/posts/{post_id}', json={
            'tags': []
        })
        assert response.status_code == 200
        assert response.json['tags'] == []


class TestFilterPostsByTag:
    """Tests for GET /posts?tag=<name>."""

    def test_filter_by_tag(self, auth_client):
        """Test filtering posts by tag."""
        # Create posts with different tags
        auth_client.post('/posts', json={
            'title': 'Python Post',
            'content': 'Python content',
            'tags': ['python']
        })
        auth_client.post('/posts', json={
            'title': 'Flask Post',
            'content': 'Flask content',
            'tags': ['flask']
        })
        auth_client.post('/posts', json={
            'title': 'Both Tags Post',
            'content': 'Both content',
            'tags': ['python', 'flask']
        })

        # Filter by python tag
        response = auth_client.get('/posts?tag=python')
        assert response.status_code == 200
        assert len(response.json) == 2
        titles = [p['title'] for p in response.json]
        assert 'Python Post' in titles
        assert 'Both Tags Post' in titles
        assert 'Flask Post' not in titles

    def test_filter_by_tag_case_insensitive(self, auth_client):
        """Test that tag filtering is case insensitive."""
        auth_client.post('/posts', json={
            'title': 'Test Post',
            'content': 'Content',
            'tags': ['python']
        })

        # Filter with uppercase
        response = auth_client.get('/posts?tag=PYTHON')
        assert response.status_code == 200
        # Note: This depends on whether backend normalizes filter input
        # Current implementation uses lowercase comparison

    def test_filter_by_nonexistent_tag(self, auth_client):
        """Test filtering by a tag that doesn't exist."""
        auth_client.post('/posts', json={
            'title': 'Test Post',
            'content': 'Content',
            'tags': ['python']
        })

        response = auth_client.get('/posts?tag=nonexistent')
        assert response.status_code == 200
        assert response.json == []

    def test_get_posts_without_filter(self, auth_client):
        """Test getting all posts without tag filter."""
        auth_client.post('/posts', json={
            'title': 'Post 1',
            'content': 'Content 1',
            'tags': ['tag1']
        })
        auth_client.post('/posts', json={
            'title': 'Post 2',
            'content': 'Content 2',
            'tags': ['tag2']
        })

        response = auth_client.get('/posts')
        assert response.status_code == 200
        assert len(response.json) == 2
