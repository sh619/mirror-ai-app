import cv2
import numpy as np
import mediapipe as mp
import base64
from typing import Dict, Any, Tuple
from PIL import Image
import io

from ..schemas.analysis import FaceAnalysis, FaceShape, SkinUndertone, SkinDepth, EyeShape
from ..core.config import settings


class FaceAnalysisService:
    def __init__(self):
        # Initialize MediaPipe Face Detection and Face Mesh
        self.mp_face_detection = mp.solutions.face_detection
        self.mp_face_mesh = mp.solutions.face_mesh
        self.mp_drawing = mp.solutions.drawing_utils

        self.face_detection = self.mp_face_detection.FaceDetection(
            model_selection=0,
            min_detection_confidence=settings.FACE_DETECTION_CONFIDENCE
        )

        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )

    def analyze_face(self, image_base64: str) -> Dict[str, Any]:
        """
        Analyze facial features from base64 encoded image
        """
        try:
            # Decode image
            image = self._decode_base64_image(image_base64)

            # Extract facial landmarks
            landmarks_data = self._extract_landmarks(image)

            if not landmarks_data["success"]:
                raise ValueError("No face detected in image")

            # Analyze face shape
            face_shape = self._analyze_face_shape(landmarks_data["landmarks"], image.shape)

            # Analyze skin tone
            skin_tone = self._analyze_skin_tone(image, landmarks_data["face_region"])

            # Analyze eye shape
            eye_shape = self._analyze_eye_shape(landmarks_data["landmarks"])

            # Analyze other features
            features = self._analyze_facial_features(landmarks_data["landmarks"])

            return {
                "success": True,
                "face_shape": face_shape,
                "skin_tone": skin_tone,
                "eye_shape": eye_shape,
                "features": features,
                "landmarks": landmarks_data["landmarks"],
                "confidence": landmarks_data["confidence"]
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

    def _decode_base64_image(self, image_base64: str) -> np.ndarray:
        """Convert base64 string to OpenCV image"""
        # Remove data:image/jpeg;base64, prefix if present
        if "," in image_base64:
            image_base64 = image_base64.split(",")[1]

        # Decode base64
        image_data = base64.b64decode(image_base64)

        # Convert to PIL Image then to numpy array
        pil_image = Image.open(io.BytesIO(image_data))
        cv_image = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)

        return cv_image

    def _extract_landmarks(self, image: np.ndarray) -> Dict[str, Any]:
        """Extract facial landmarks using MediaPipe"""
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

        # Detect face
        detection_results = self.face_detection.process(rgb_image)

        if not detection_results.detections:
            return {"success": False, "error": "No face detected"}

        # Get face mesh landmarks
        mesh_results = self.face_mesh.process(rgb_image)

        if not mesh_results.multi_face_landmarks:
            return {"success": False, "error": "Could not extract facial landmarks"}

        landmarks = mesh_results.multi_face_landmarks[0]
        h, w = image.shape[:2]

        # Convert normalized landmarks to pixel coordinates
        landmark_points = []
        for landmark in landmarks.landmark:
            x = int(landmark.x * w)
            y = int(landmark.y * h)
            landmark_points.append([x, y])

        # Get face region for skin tone analysis
        detection = detection_results.detections[0]
        bbox = detection.location_data.relative_bounding_box
        face_region = {
            "x": int(bbox.xmin * w),
            "y": int(bbox.ymin * h),
            "width": int(bbox.width * w),
            "height": int(bbox.height * h)
        }

        return {
            "success": True,
            "landmarks": landmark_points,
            "face_region": face_region,
            "confidence": detection.score[0]
        }

    def _analyze_face_shape(self, landmarks: list, image_shape: tuple) -> FaceShape:
        """Analyze face shape based on landmark ratios"""
        # Key landmark indices (MediaPipe Face Mesh)
        # These correspond to specific facial points
        forehead_points = [10, 151]  # Forehead width points
        cheek_points = [234, 454]    # Cheek width points
        jaw_points = [172, 397]      # Jaw width points
        chin_point = [18]            # Chin point
        temple_points = [127, 356]   # Temple points

        # Calculate distances
        def distance(p1, p2):
            return np.sqrt((p1[0] - p2[0])**2 + (p1[1] - p2[1])**2)

        try:
            forehead_width = distance(landmarks[forehead_points[0]], landmarks[forehead_points[1]])
            cheek_width = distance(landmarks[cheek_points[0]], landmarks[cheek_points[1]])
            jaw_width = distance(landmarks[jaw_points[0]], landmarks[jaw_points[1]])

            # Face length (temple to chin)
            face_length = distance(landmarks[temple_points[0]], landmarks[chin_point[0]])

            # Calculate ratios
            width_to_length = max(forehead_width, cheek_width, jaw_width) / face_length
            forehead_to_jaw = forehead_width / jaw_width if jaw_width > 0 else 1

            # Classify face shape based on ratios
            if width_to_length > 0.85:  # Wide face
                if abs(forehead_width - jaw_width) < 0.1 * cheek_width:
                    return FaceShape.ROUND
                else:
                    return FaceShape.SQUARE
            elif width_to_length < 0.65:  # Long face
                return FaceShape.OBLONG
            elif forehead_to_jaw > 1.2:  # Forehead significantly wider than jaw
                return FaceShape.HEART
            elif forehead_to_jaw < 0.8:  # Jaw significantly wider than forehead
                return FaceShape.DIAMOND
            else:
                return FaceShape.OVAL  # Default/balanced proportions

        except (IndexError, ZeroDivisionError):
            return FaceShape.OVAL  # Default fallback

    def _analyze_skin_tone(self, image: np.ndarray, face_region: Dict[str, int]) -> Dict[str, str]:
        """Analyze skin tone and undertone from face region"""
        # Extract face region
        x, y, w, h = face_region["x"], face_region["y"], face_region["width"], face_region["height"]

        # Add padding and ensure we're within image bounds
        padding = 20
        x = max(padding, x)
        y = max(padding, y)
        w = min(w, image.shape[1] - x - padding)
        h = min(h, image.shape[0] - y - padding)

        face_roi = image[y:y+h, x:x+w]

        # Convert to different color spaces for analysis
        lab_image = cv2.cvtColor(face_roi, cv2.COLOR_BGR2LAB)
        hsv_image = cv2.cvtColor(face_roi, cv2.COLOR_BGR2HSV)

        # Calculate average values
        avg_lab = np.mean(lab_image, axis=(0, 1))
        avg_hsv = np.mean(hsv_image, axis=(0, 1))
        avg_bgr = np.mean(face_roi, axis=(0, 1))

        # Determine skin depth based on L channel (lightness)
        lightness = avg_lab[0]
        if lightness > 75:
            depth = SkinDepth.FAIR
        elif lightness > 65:
            depth = SkinDepth.LIGHT
        elif lightness > 55:
            depth = SkinDepth.MEDIUM
        elif lightness > 45:
            depth = SkinDepth.TAN
        elif lightness > 35:
            depth = SkinDepth.DEEP
        else:
            depth = SkinDepth.RICH

        # Determine undertone based on color analysis
        # This is a simplified approach - in production, you'd want more sophisticated algorithms
        b, g, r = avg_bgr
        a, b_channel = avg_lab[1], avg_lab[2]

        # Undertone analysis based on color channels
        if b_channel > 128:  # More yellow
            if r > g > b:  # Red-yellow dominance
                undertone = SkinUndertone.WARM
            else:
                undertone = SkinUndertone.OLIVE
        elif b_channel < 120:  # More blue
            undertone = SkinUndertone.COOL
        else:
            undertone = SkinUndertone.NEUTRAL

        return {
            "undertone": undertone,
            "depth": depth
        }

    def _analyze_eye_shape(self, landmarks: list) -> EyeShape:
        """Analyze eye shape based on landmark positions"""
        # Eye landmark indices (simplified)
        left_eye_points = [33, 7, 163, 144, 145, 153, 154, 155]  # Left eye outline
        right_eye_points = [362, 382, 381, 380, 374, 373, 390, 249]  # Right eye outline

        try:
            # Calculate eye dimensions for left eye
            left_width = np.sqrt((landmarks[33][0] - landmarks[133][0])**2 +
                               (landmarks[33][1] - landmarks[133][1])**2)
            left_height = np.sqrt((landmarks[159][0] - landmarks[145][0])**2 +
                                (landmarks[159][1] - landmarks[145][1])**2)

            # Eye width to height ratio
            eye_ratio = left_width / left_height if left_height > 0 else 2.5

            # Classify eye shape
            if eye_ratio > 3.0:
                return EyeShape.ALMOND
            elif eye_ratio < 2.0:
                return EyeShape.ROUND
            else:
                # Additional analysis needed for hooded, monolid, etc.
                # This would require more sophisticated 3D analysis
                return EyeShape.ALMOND  # Default

        except (IndexError, ZeroDivisionError):
            return EyeShape.ALMOND  # Default fallback

    def _analyze_facial_features(self, landmarks: list) -> Dict[str, str]:
        """Analyze other facial features like eyebrows and lips"""
        # This is a simplified implementation
        # In practice, you'd want more detailed analysis

        return {
            "eyebrow_shape": "arched",  # Would need specific landmark analysis
            "lip_shape": "full",        # Would need lip landmark analysis
            "skin_type": "combination"  # Would need texture analysis or user input
        }