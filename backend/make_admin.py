from app import create_app, db
from models import User
import sys

app = create_app()

if len(sys.argv) < 2:
    print("Usage: python make_admin.py <username>")
    sys.exit(1)

username = sys.argv[1]

with app.app_context():
    user = User.query.filter_by(username=username).first()
    if user:
        user.is_admin = True
        db.session.commit()
        print(f"User {username} is now an admin.")
    else:
        print(f"User {username} not found.")
