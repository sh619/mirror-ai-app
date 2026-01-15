from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from typing import Dict, Any
import time
import uuid
import asyncio
from datetime import datetime, timedelta

from ...schemas.analysis import (
    FaceAnalysisRequest, ToolAnalysisRequest,
    FaceAnalysisResponse, ToolAnalysisResponse, ProfileCompleteResponse
)
from ...services.face_analysis import FaceAnalysisService
from ...services.tool_recognition import ToolRecognitionService
from ...core.config import settings

router = APIRouter(prefix="/analysis", tags=["analysis"])

# Service instances
face_service = FaceAnalysisService()
tool_service = ToolRecognitionService()

# In-memory session storage (replace with Redis in production)
active_sessions: Dict[str, Dict[str, Any]] = {}


@router.post("/face", response_model=FaceAnalysisResponse)
async def analyze_face(request: FaceAnalysisRequest, background_tasks: BackgroundTasks):
    """
    Analyze facial features from uploaded image
    """
    start_time = time.time()

    try:
        # Validate image data
        if not request.image_data:
            raise HTTPException(status_code=400, detail="No image data provided")

        # Create session token if not provided
        session_token = request.session_token or str(uuid.uuid4())

        # Initialize session
        active_sessions[session_token] = {
            "created_at": datetime.utcnow(),
            "expires_at": datetime.utcnow() + timedelta(hours=1),
            "face_image": request.image_data,
            "status": "processing_face"
        }

        # Perform face analysis
        analysis_result = face_service.analyze_face(request.image_data)

        if not analysis_result.get("success"):
            raise HTTPException(
                status_code=422,
                detail=f"Face analysis failed: {analysis_result.get('error', 'Unknown error')}"
            )

        # Store face analysis in session
        active_sessions[session_token].update({
            "face_analysis": analysis_result,
            "status": "face_complete"
        })

        # Schedule cleanup
        background_tasks.add_task(cleanup_expired_sessions)

        processing_time = time.time() - start_time

        return FaceAnalysisResponse(
            success=True,
            data={
                "face_analysis": {
                    "face_shape": analysis_result["face_shape"],
                    "skin_tone": analysis_result["skin_tone"],
                    "features": {
                        "eye_shape": analysis_result["eye_shape"],
                        **analysis_result["features"]
                    },
                    "confidence": analysis_result["confidence"]
                },
                "session_token": session_token
            },
            processing_time=processing_time
        )

    except HTTPException:
        raise
    except Exception as e:
        processing_time = time.time() - start_time
        return FaceAnalysisResponse(
            success=False,
            error=f"Internal server error: {str(e)}",
            processing_time=processing_time
        )


@router.post("/tools", response_model=ToolAnalysisResponse)
async def analyze_tools(request: ToolAnalysisRequest, background_tasks: BackgroundTasks):
    """
    Analyze makeup tools and products from uploaded image
    """
    start_time = time.time()

    try:
        # Validate session token
        if request.session_token not in active_sessions:
            raise HTTPException(status_code=404, detail="Invalid or expired session")

        session = active_sessions[request.session_token]

        # Check if face analysis was completed
        if session.get("status") != "face_complete":
            raise HTTPException(status_code=400, detail="Face analysis must be completed first")

        # Validate image data
        if not request.image_data:
            raise HTTPException(status_code=400, detail="No image data provided")

        # Update session
        session.update({
            "tools_image": request.image_data,
            "status": "processing_tools"
        })

        # Perform tool analysis
        analysis_result = await tool_service.analyze_makeup_collection(request.image_data)

        if not analysis_result.get("success"):
            raise HTTPException(
                status_code=422,
                detail=f"Tool analysis failed: {analysis_result.get('error', 'Unknown error')}"
            )

        # Store tool analysis in session
        session.update({
            "tool_analysis": analysis_result,
            "status": "tools_complete"
        })

        # Schedule cleanup
        background_tasks.add_task(cleanup_expired_sessions)

        processing_time = time.time() - start_time

        return ToolAnalysisResponse(
            success=True,
            data={
                "tool_analysis": {
                    "tools": [tool.dict() for tool in analysis_result["tools"]],
                    "products": [product.dict() for product in analysis_result["products"]],
                    "constraints": analysis_result["constraints"],
                    "completeness": analysis_result["completeness"].dict()
                }
            },
            processing_time=processing_time,
            session_token=request.session_token
        )

    except HTTPException:
        raise
    except Exception as e:
        processing_time = time.time() - start_time
        return ToolAnalysisResponse(
            success=False,
            error=f"Internal server error: {str(e)}",
            processing_time=processing_time
        )


@router.post("/complete", response_model=ProfileCompleteResponse)
async def complete_profile(session_token: str, background_tasks: BackgroundTasks):
    """
    Complete user profile creation and return comprehensive analysis
    """
    start_time = time.time()

    try:
        # Validate session token
        if session_token not in active_sessions:
            raise HTTPException(status_code=404, detail="Invalid or expired session")

        session = active_sessions[session_token]

        # Check if both analyses are completed
        if session.get("status") != "tools_complete":
            raise HTTPException(status_code=400, detail="Both face and tool analysis must be completed first")

        # Compile complete profile
        face_analysis = session["face_analysis"]
        tool_analysis = session["tool_analysis"]

        user_profile = {
            "id": str(uuid.uuid4()),
            "face_analysis": {
                "face_shape": face_analysis["face_shape"],
                "skin_tone": face_analysis["skin_tone"],
                "features": {
                    "eye_shape": face_analysis["eye_shape"],
                    **face_analysis["features"]
                },
                "skin_condition": {
                    "type": face_analysis["features"]["skin_type"],
                    "concerns": []
                },
                "confidence": face_analysis["confidence"]
            },
            "tool_analysis": {
                "tools": [tool.dict() for tool in tool_analysis["tools"]],
                "products": [product.dict() for product in tool_analysis["products"]],
                "constraints": tool_analysis["constraints"],
                "completeness": tool_analysis["completeness"].dict()
            },
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }

        # Update session status
        session.update({
            "user_profile": user_profile,
            "status": "completed"
        })

        # TODO: Save to database
        # In production, you would save the user profile to your database here

        # Schedule cleanup
        background_tasks.add_task(cleanup_expired_sessions)

        processing_time = time.time() - start_time

        return ProfileCompleteResponse(
            success=True,
            data={
                "user_profile": user_profile
            },
            processing_time=processing_time
        )

    except HTTPException:
        raise
    except Exception as e:
        processing_time = time.time() - start_time
        return ProfileCompleteResponse(
            success=False,
            error=f"Internal server error: {str(e)}",
            processing_time=processing_time
        )


@router.get("/session/{session_token}")
async def get_session_status(session_token: str):
    """
    Get current session status and data
    """
    if session_token not in active_sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    session = active_sessions[session_token]

    # Check if session has expired
    if datetime.utcnow() > session["expires_at"]:
        del active_sessions[session_token]
        raise HTTPException(status_code=410, detail="Session expired")

    return {
        "session_token": session_token,
        "status": session.get("status"),
        "created_at": session.get("created_at"),
        "expires_at": session.get("expires_at")
    }


async def cleanup_expired_sessions():
    """
    Background task to clean up expired sessions
    """
    current_time = datetime.utcnow()
    expired_tokens = [
        token for token, session in active_sessions.items()
        if current_time > session.get("expires_at", current_time)
    ]

    for token in expired_tokens:
        del active_sessions[token]

    print(f"Cleaned up {len(expired_tokens)} expired sessions")