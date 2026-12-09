
from getpass import getpass

from app import create_app
from extensions import db, bcrypt
from models import User


def reset_admin_password():
    app = create_app()

    with app.app_context():
        email = input("Enter admin email: ").strip().lower()

        admin = User.query.filter_by(
            email=email,
            role="admin"
        ).first()

        if not admin:
            print("Admin account not found.")
            return

        password = getpass("Enter new admin password: ")
        confirm = getpass("Confirm new admin password: ")

        if len(password) < 8 or len(password) > 72:
            print("Password must contain 8–72 characters.")
            return

        if password != confirm:
            print("Passwords do not match.")
            return

        admin.password = bcrypt.generate_password_hash(
            password
        ).decode("utf-8")

        db.session.commit()

        print("Admin password updated successfully!")


if __name__ == "__main__":
    reset_admin_password()
