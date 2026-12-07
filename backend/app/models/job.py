from sqlalchemy import JSON, Column, ForeignKey, Integer, String, Text

from app.database import Base


class Job(Base):
    __tablename__ = "jobs"
    id = Column(Integer, primary_key=True)
    owner_id = Column(Integer, ForeignKey("users.id"), index=True)
    title = Column(String(255), nullable=False)
    company = Column(String(255), default="")
    location = Column(String(255), default="")
    description = Column(Text, nullable=False)
    skills = Column(JSON, default=list)
