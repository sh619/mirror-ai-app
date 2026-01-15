from sqlalchemy import Column, String, DateTime, JSON, Float, Boolean, Text, Integer
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime
import uuid

Base = declarative_base()


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    # Face Analysis Results
    face_shape = Column(String(50))  # diamond, round, oval, etc.
    skin_undertone = Column(String(20))  # warm, cool, neutral, olive
    skin_depth = Column(String(20))  # fair, light, medium, tan, deep, rich
    eye_shape = Column(String(50))  # almond, round, hooded, etc.
    eyebrow_shape = Column(String(50))
    lip_shape = Column(String(50))
    skin_type = Column(String(20))  # oily, dry, combination, normal, sensitive
    skin_concerns = Column(JSON)  # array of concerns

    # Face Analysis Raw Data
    facial_landmarks = Column(JSON)  # MediaPipe landmarks
    face_analysis_confidence = Column(Float)

    # Tool Analysis Results
    detected_tools = Column(JSON)  # array of tool objects
    detected_products = Column(JSON)  # array of product objects with colors
    tool_constraints = Column(JSON)  # array of constraint strings
    collection_completeness_essential = Column(Float)  # percentage
    collection_completeness_recommended = Column(Float)  # percentage

    # Images
    face_image_url = Column(String(500))
    tools_image_url = Column(String(500))

    # Analysis Metadata
    gemini_face_response = Column(Text)  # raw Gemini response for face analysis
    gemini_tools_response = Column(Text)  # raw Gemini response for tools
    analysis_version = Column(String(20), default="1.0")  # for model versioning

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Status
    analysis_status = Column(String(20), default="processing")  # processing, completed, failed
    is_active = Column(Boolean, default=True)


class AnalysisSession(Base):
    __tablename__ = "analysis_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_profile_id = Column(UUID(as_uuid=True), nullable=True)  # links to UserProfile after completion

    # Session tracking
    session_token = Column(String(100), unique=True)
    current_step = Column(String(50))  # face_capture, tool_capture, processing, completed

    # Temporary data during analysis
    temp_face_image = Column(Text)  # base64 encoded
    temp_tools_image = Column(Text)  # base64 encoded

    # Processing status
    face_analysis_status = Column(String(20), default="pending")
    tools_analysis_status = Column(String(20), default="pending")

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expires_at = Column(DateTime)  # sessions expire after 1 hour

    # Error tracking
    error_message = Column(Text, nullable=True)
    retry_count = Column(Integer, default=0)