from flask import (Blueprint, request, jsonify, session, abort,
                   send_from_directory, current_app)
from app import db, ALLOWED_EXTENSIONS
from models import User, Post, Comment, Tag
from functools import wraps

import re
import os
import uuid

main_bp = Blueprint('main', __name__)


def allowed_file(filename):
    """Check if file extension is allowed."""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def save_image(file):
    """Save uploaded image and return filename."""
    if file and allowed_file(file.filename):
        # Generate unique filename
        ext = file.filename.rsplit('.', 1)[1].lower()
        filename = f"{uuid.uuid4().hex}.{ext}"
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        return filename
    return None


def delete_image(filename):
    """Delete image file if exists."""
    if filename:
        filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
        if os.path.exists(filepath):
            os.remove(filepath)


def get_or_create_tags(tag_names):
    """Get existing tags or create new ones."""
    tags = []
    for name in tag_names:
        name = name.strip().lower()
        if not name:
            continue
        tag = Tag.query.filter_by(name=name).first()
        if not tag:
            tag = Tag(name=name)
            db.session.add(tag)
        tags.append(tag)
    return tags


def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    return decorated_function


def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Unauthorized'}), 401
        user = db.session.get(User, session['user_id'])
        if not user or not user.is_admin:
            return jsonify({'error': 'Forbidden'}), 403
        return f(*args, **kwargs)
    return decorated_function


# Auth Routes
@main_bp.route('/auth/register', methods=['POST'])
def register():
    data = request.json
    if not re.match(r"[^@]+@[^@]+\.[^@]+", data['username']):
        return jsonify({'error': 'Invalid email format'}), 400

    if User.query.filter_by(username=data['username']).first():
        return jsonify({'error': 'Email already exists'}), 400

    user = User(username=data['username'])
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({'message': 'User registered'}), 201


@main_bp.route('/auth/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(username=data['username']).first()

    if user and user.check_password(data['password']):
        session['user_id'] = user.id
        return jsonify({
            'message': 'Logged in',
            'user': {
                'id': user.id,
                'username': user.username,
                'is_admin': user.is_admin
            }
        })
    return jsonify({'error': 'Invalid credentials'}), 401


@main_bp.route('/auth/logout', methods=['POST'])
def logout():
    session.pop('user_id', None)
    return jsonify({'message': 'Logged out'})


@main_bp.route('/auth/me', methods=['GET'])
def get_current_user():
    user_id = session.get('user_id')
    if not user_id:
        return jsonify(None)
    user = db.session.get(User, user_id)
    if not user:
        # User was deleted or doesn't exist, clear session
        session.clear()
        return jsonify(None)
    return jsonify({
        'id': user.id,
        'username': user.username,
        'is_admin': user.is_admin
    })


# Tag Routes
@main_bp.route('/tags', methods=['GET'])
def get_tags():
    tags = Tag.query.order_by(Tag.name).all()
    return jsonify([t.to_dict() for t in tags])


# Upload Routes
@main_bp.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(current_app.config['UPLOAD_FOLDER'], filename)


# Post Routes
@main_bp.route('/posts', methods=['GET'])
def get_posts():
    tag_filter = request.args.get('tag')
    query = Post.query
    if tag_filter:
        query = query.join(Post.tags).filter(Tag.name == tag_filter.lower())
    posts = query.order_by(Post.created_at.desc()).all()
    return jsonify([p.to_dict() for p in posts])


@main_bp.route('/posts', methods=['POST'])
@login_required
def create_post():
    # Handle both JSON and multipart form data
    if request.content_type and 'multipart/form-data' in request.content_type:
        title = request.form.get('title')
        content = request.form.get('content')
        tags_str = request.form.get('tags', '')
        tags = [t.strip() for t in tags_str.split(',') if t.strip()]
        image = request.files.get('image')
    else:
        data = request.json
        title = data.get('title')
        content = data.get('content')
        tags = data.get('tags', [])
        image = None

    post = Post(
        title=title,
        content=content,
        author_id=session['user_id']
    )

    # Handle image upload
    if image:
        filename = save_image(image)
        if filename:
            post.image_filename = filename

    # Handle tags
    if tags:
        post.tags = get_or_create_tags(tags)

    db.session.add(post)
    db.session.commit()
    return jsonify(post.to_dict()), 201


@main_bp.route('/posts/<int:id>', methods=['GET'])
def get_post(id):
    post = db.session.get(Post, id)
    if not post:
        abort(404)
    return jsonify({
        **post.to_dict(),
        'comments': [c.to_dict() for c in post.comments]
    })


@main_bp.route('/posts/<int:id>', methods=['PUT'])
@login_required
def update_post(id):
    post = db.session.get(Post, id)
    if not post:
        abort(404)
    user = db.session.get(User, session['user_id'])

    # Allow edit only if user is author or admin
    if post.author_id != session['user_id'] and not user.is_admin:
        return jsonify({'error': 'You can only edit your own posts'}), 403

    # Handle both JSON and multipart form data
    if request.content_type and 'multipart/form-data' in request.content_type:
        title = request.form.get('title')
        content = request.form.get('content')
        tags_str = request.form.get('tags', '')
        tags = [t.strip() for t in tags_str.split(',') if t.strip()]
        image = request.files.get('image')
        remove_image = request.form.get('remove_image') == 'true'
    else:
        data = request.json
        title = data.get('title')
        content = data.get('content')
        tags = data.get('tags')
        image = None
        remove_image = data.get('remove_image', False)

    if title:
        post.title = title
    if content:
        post.content = content

    # Handle image
    if remove_image and post.image_filename:
        delete_image(post.image_filename)
        post.image_filename = None
    elif image:
        # Delete old image if exists
        if post.image_filename:
            delete_image(post.image_filename)
        filename = save_image(image)
        if filename:
            post.image_filename = filename

    # Update tags if provided
    if tags is not None:
        post.tags = get_or_create_tags(tags) if tags else []

    db.session.commit()
    return jsonify(post.to_dict())


@main_bp.route('/posts/<int:id>', methods=['DELETE'])
@admin_required
def delete_post(id):
    post = db.session.get(Post, id)
    if not post:
        abort(404)
    db.session.delete(post)
    db.session.commit()
    return jsonify({'message': 'Post deleted'})


@main_bp.route('/posts/<int:id>/comments', methods=['POST'])
@login_required
def add_comment(id):
    post = db.session.get(Post, id)
    if not post:
        abort(404)
    data = request.json
    comment = Comment(
        content=data['content'],
        post_id=post.id,
        author_id=session['user_id']
    )
    db.session.add(comment)
    db.session.commit()
    return jsonify(comment.to_dict()), 201
