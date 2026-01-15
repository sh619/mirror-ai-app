from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


# Enums for standardized values
class FaceShape(str, Enum):
    DIAMOND = "diamond"
    ROUND = "round"
    OVAL = "oval"
    SQUARE = "square"
    HEART = "heart"
    OBLONG = "oblong"


class SkinUndertone(str, Enum):
    WARM = "warm"
    COOL = "cool"
    NEUTRAL = "neutral"
    OLIVE = "olive"


class SkinDepth(str, Enum):
    FAIR = "fair"
    LIGHT = "light"
    MEDIUM = "medium"
    TAN = "tan"
    DEEP = "deep"
    RICH = "rich"


class EyeShape(str, Enum):
    ALMOND = "almond"
    ROUND = "round"
    HOODED = "hooded"
    MONOLID = "monolid"
    DOWNTURNED = "downturned"
    UPTURNED = "upturned"


class FinishType(str, Enum):
    MATTE = "matte"
    SATIN = "satin"
    SHIMMER = "shimmer"
    METALLIC = "metallic"
    GLOSS = "gloss"


# Color Schemas
class MakeupColor(BaseModel):
    id: str
    gemini_description: str
    rgb: List[int] = Field(..., min_items=3, max_items=3)
    hex: str = Field(..., pattern=r"^#[0-9A-Fa-f]{6}$")
    hsl: List[float] = Field(..., min_items=3, max_items=3)
    makeup_category: str
    undertone: SkinUndertone
    finish: Optional[FinishType] = None


# Tool Schemas
class MakeupTool(BaseModel):
    id: str
    type: str = Field(..., description="brush, sponge, applicator, tool")
    category: str
    name: str
    detected: bool = True
    confidence: float = Field(..., ge=0.0, le=1.0)


class MakeupProduct(BaseModel):
    id: str
    type: str = Field(..., description="lipstick, eyeshadow, blush, foundation, etc.")
    colors: List[MakeupColor]
    brand: Optional[str] = None
    finish: Optional[str] = None


# Face Analysis Schemas
class FaceFeatures(BaseModel):
    eye_shape: EyeShape
    eyebrow_shape: str
    lip_shape: str


class SkinTone(BaseModel):
    undertone: SkinUndertone
    depth: SkinDepth


class SkinCondition(BaseModel):
    type: str = Field(..., description="oily, dry, combination, normal, sensitive")
    concerns: List[str] = Field(default_factory=list)


class FaceAnalysis(BaseModel):
    face_shape: FaceShape
    skin_tone: SkinTone
    features: FaceFeatures
    skin_condition: SkinCondition
    confidence: float = Field(..., ge=0.0, le=1.0)
    landmarks: Optional[Dict[str, Any]] = None


# Tool Analysis Schemas
class ToolCompleteness(BaseModel):
    essential: float = Field(..., ge=0.0, le=100.0)
    recommended: float = Field(..., ge=0.0, le=100.0)


class ToolAnalysis(BaseModel):
    tools: List[MakeupTool]
    products: List[MakeupProduct]
    constraints: List[str]
    completeness: ToolCompleteness


# Combined Profile Schema
class UserProfile(BaseModel):
    id: str
    face_analysis: FaceAnalysis
    tool_analysis: ToolAnalysis
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Request Schemas
class FaceAnalysisRequest(BaseModel):
    image_data: str = Field(..., description="Base64 encoded image")
    session_token: Optional[str] = None


class ToolAnalysisRequest(BaseModel):
    image_data: str = Field(..., description="Base64 encoded image")
    session_token: str = Field(..., description="Session token from face analysis")


# Response Schemas
class AnalysisStep(BaseModel):
    id: str
    title: str
    description: str
    status: str = Field(..., description="pending, processing, completed, error")
    progress: float = Field(..., ge=0.0, le=100.0)


class AnalysisResponse(BaseModel):
    success: bool
    data: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    processing_time: float
    session_token: Optional[str] = None


class FaceAnalysisResponse(AnalysisResponse):
    data: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Contains face_analysis and session_token"
    )


class ToolAnalysisResponse(AnalysisResponse):
    data: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Contains tool_analysis"
    )


class ProfileCompleteResponse(AnalysisResponse):
    data: Optional[Dict[str, Any]] = Field(
        default=None,
        description="Contains complete user_profile"
    )