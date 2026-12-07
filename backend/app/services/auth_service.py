from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.security import create_token, hash_password, verify_password
from app.models.user import User


def register(db: Session, email: str, name: str, password: str) -> User:
    email = email.lower()
    if db.query(User).filter_by(email=email).first():
        raise HTTPException(409, "Email already registered")
    user = User(email=email, name=name, hashed_password=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def login(db: Session, email: str, password: str) -> str:
    user = db.query(User).filter_by(email=email.lower()).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(401, "Incorrect email or password")
    return create_token(user.id)
