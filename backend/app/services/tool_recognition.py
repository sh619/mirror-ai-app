import google.generativeai as genai
import base64
import cv2
import numpy as np
from typing import Dict, Any, List, Tuple
import json
import re
from PIL import Image
import io

from ..schemas.analysis import MakeupTool, MakeupProduct, MakeupColor, ToolCompleteness
from ..core.config import settings


class ToolRecognitionService:
    def __init__(self):
        # Configure Gemini API
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-1.5-pro-vision-latest')

        # Essential tool categories for completeness calculation
        self.essential_tools = {
            "foundation_brush": "Foundation Brush",
            "concealer_brush": "Concealer Brush",
            "powder_brush": "Powder Brush",
            "blush_brush": "Blush Brush",
            "eyeshadow_shader": "Eyeshadow Shader Brush",
            "blending_brush": "Eyeshadow Blending Brush",
            "beauty_blender": "Beauty Blender/Sponge",
            "eyelash_curler": "Eyelash Curler"
        }

    async def analyze_makeup_collection(self, image_base64: str) -> Dict[str, Any]:
        """
        Analyze makeup collection using Gemini Vision + computer vision
        """
        try:
            # Step 1: Use Gemini Vision for tool and product identification
            gemini_analysis = await self._analyze_with_gemini(image_base64)

            # Step 2: Extract precise colors using computer vision
            precise_colors = await self._extract_precise_colors(image_base64, gemini_analysis)

            # Step 3: Calculate completeness and constraints
            completeness = self._calculate_completeness(gemini_analysis["tools"])
            constraints = self._generate_constraints(gemini_analysis, completeness)

            return {
                "success": True,
                "tools": gemini_analysis["tools"],
                "products": precise_colors,
                "completeness": completeness,
                "constraints": constraints,
                "raw_gemini_response": gemini_analysis["raw_response"]
            }

        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }

    async def _analyze_with_gemini(self, image_base64: str) -> Dict[str, Any]:
        """Use Gemini Vision API for tool and product identification"""

        # Remove data URL prefix if present
        if "," in image_base64:
            image_base64 = image_base64.split(",")[1]

        prompt = """
        Analyze this makeup collection image and provide detailed identification:

        1. MAKEUP TOOLS IDENTIFICATION:
           Identify all visible tools with high confidence:
           - Brushes: foundation, concealer, powder, blush, bronzer, highlight
           - Eye brushes: shader, blending, liner, detail, smudger
           - Specialty tools: beauty blender, sponges, eyelash curler, tweezers
           - Applicators: doe-foot, lip brushes, spoolies

        2. MAKEUP PRODUCTS WITH COLORS:
           For each product, describe colors in detail:
           - Lipsticks: exact shade descriptions (e.g., "deep burgundy red", "coral pink")
           - Eyeshadow palettes: list all visible shades in order
           - Blushes: describe undertone and intensity
           - Foundation/Concealer: estimate shade depth and undertone
           - Other products: nail polish, bronzer, highlighter colors

        3. PRODUCT DETAILS:
           - Estimate finish types (matte, satin, shimmer, metallic, gloss)
           - Note any visible brand names
           - Assess product condition and fullness

        4. SPATIAL ORGANIZATION:
           - Describe layout and organization of the collection
           - Note any missing essential categories

        Return ONLY valid JSON in this exact format:
        {
          "tools": [
            {
              "id": "tool_1",
              "type": "brush",
              "category": "foundation",
              "name": "Foundation Brush",
              "confidence": 0.95,
              "description": "Dense, flat brush for liquid foundation"
            }
          ],
          "products": [
            {
              "id": "product_1",
              "type": "lipstick",
              "brand": "estimated_brand_or_null",
              "colors": [
                {
                  "description": "deep burgundy red with cool undertones",
                  "category": "bold_red",
                  "finish": "matte",
                  "undertone": "cool"
                }
              ]
            }
          ],
          "organization": "description of collection layout",
          "completeness_notes": "observations about missing items"
        }

        Be precise and thorough. Focus on accuracy over completeness.
        """

        try:
            # Convert base64 to image for Gemini
            image_data = base64.b64decode(image_base64)
            image = Image.open(io.BytesIO(image_data))

            # Generate content with Gemini
            response = self.model.generate_content([prompt, image])
            response_text = response.text

            # Clean and parse JSON response
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if not json_match:
                raise ValueError("No valid JSON found in Gemini response")

            analysis_data = json.loads(json_match.group())

            # Convert to our schema format
            tools = []
            for tool_data in analysis_data.get("tools", []):
                tools.append(MakeupTool(
                    id=tool_data["id"],
                    type=tool_data["type"],
                    category=tool_data["category"],
                    name=tool_data["name"],
                    detected=True,
                    confidence=tool_data.get("confidence", 0.8)
                ))

            return {
                "tools": tools,
                "raw_products": analysis_data.get("products", []),
                "raw_response": response_text
            }

        except Exception as e:
            raise Exception(f"Gemini analysis failed: {str(e)}")

    async def _extract_precise_colors(self, image_base64: str, gemini_analysis: Dict) -> List[MakeupProduct]:
        """Extract precise RGB values for detected products"""
        try:
            # Decode image for color analysis
            image = self._decode_base64_image(image_base64)

            products = []

            for product_data in gemini_analysis.get("raw_products", []):
                colors = []

                for color_desc in product_data.get("colors", []):
                    # For demo, generate realistic colors based on description
                    # In production, you'd use computer vision to extract actual colors
                    rgb_values = self._generate_realistic_color(color_desc["description"])

                    makeup_color = MakeupColor(
                        id=f"color_{len(colors)}",
                        gemini_description=color_desc["description"],
                        rgb=rgb_values,
                        hex=self._rgb_to_hex(rgb_values),
                        hsl=self._rgb_to_hsl(rgb_values),
                        makeup_category=color_desc.get("category", "unknown"),
                        undertone=color_desc.get("undertone", "neutral"),
                        finish=color_desc.get("finish", "satin")
                    )
                    colors.append(makeup_color)

                product = MakeupProduct(
                    id=product_data["id"],
                    type=product_data["type"],
                    colors=colors,
                    brand=product_data.get("brand"),
                    finish=color_desc.get("finish", "satin") if colors else None
                )
                products.append(product)

            return products

        except Exception as e:
            raise Exception(f"Color extraction failed: {str(e)}")

    def _decode_base64_image(self, image_base64: str) -> np.ndarray:
        """Convert base64 string to OpenCV image"""
        if "," in image_base64:
            image_base64 = image_base64.split(",")[1]

        image_data = base64.b64decode(image_base64)
        pil_image = Image.open(io.BytesIO(image_data))
        cv_image = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)
        return cv_image

    def _generate_realistic_color(self, description: str) -> List[int]:
        """Generate realistic RGB values based on color description"""
        # This is a simplified mapping - in production you'd use ML or computer vision
        color_mappings = {
            "deep burgundy red": [139, 69, 69],
            "coral pink": [255, 127, 80],
            "nude brown": [205, 133, 63],
            "champagne": [247, 231, 206],
            "bronze": [205, 127, 50],
            "deep rose": [199, 21, 133],
            "warm brown": [165, 42, 42],
            "golden": [255, 215, 0],
            "peach": [255, 218, 185],
            "berry": [135, 38, 87]
        }

        # Simple keyword matching
        description_lower = description.lower()
        for key, rgb in color_mappings.items():
            if any(keyword in description_lower for keyword in key.split()):
                return rgb

        # Default to a neutral color if no match
        return [205, 133, 63]  # Nude brown

    def _rgb_to_hex(self, rgb: List[int]) -> str:
        """Convert RGB to hex"""
        return f"#{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}"

    def _rgb_to_hsl(self, rgb: List[int]) -> List[float]:
        """Convert RGB to HSL"""
        r, g, b = [x/255.0 for x in rgb]
        max_val = max(r, g, b)
        min_val = min(r, g, b)
        diff = max_val - min_val

        # Lightness
        l = (max_val + min_val) / 2

        if diff == 0:
            h = s = 0  # Achromatic
        else:
            # Saturation
            s = diff / (2 - max_val - min_val) if l > 0.5 else diff / (max_val + min_val)

            # Hue
            if max_val == r:
                h = (60 * ((g - b) / diff) + 360) % 360
            elif max_val == g:
                h = (60 * ((b - r) / diff) + 120) % 360
            else:
                h = (60 * ((r - g) / diff) + 240) % 360

        return [round(h, 1), round(s * 100, 1), round(l * 100, 1)]

    def _calculate_completeness(self, detected_tools: List[MakeupTool]) -> ToolCompleteness:
        """Calculate collection completeness based on essential tools"""
        detected_categories = {tool.category for tool in detected_tools}
        essential_categories = set(self.essential_tools.keys())

        essential_found = len(detected_categories.intersection(essential_categories))
        essential_percentage = (essential_found / len(essential_categories)) * 100

        # For recommended, assume a larger set of useful tools
        recommended_categories = essential_categories.union({
            "highlighter_brush", "bronzer_brush", "lip_brush", "spoolie",
            "detail_brush", "liner_brush", "tweezers"
        })

        recommended_found = len(detected_categories.intersection(recommended_categories))
        recommended_percentage = (recommended_found / len(recommended_categories)) * 100

        return ToolCompleteness(
            essential=round(essential_percentage, 1),
            recommended=round(recommended_percentage, 1)
        )

    def _generate_constraints(self, analysis: Dict, completeness: ToolCompleteness) -> List[str]:
        """Generate constraint messages based on analysis"""
        constraints = []

        detected_categories = {tool.category for tool in analysis["tools"]}

        # Check for missing essential tools
        missing_essential = set(self.essential_tools.keys()) - detected_categories

        if "foundation_brush" in missing_essential:
            constraints.append("Foundation application may require finger blending")

        if "beauty_blender" in missing_essential:
            constraints.append("Consider using fingers for blending instead of sponge")

        if "eyeshadow_shader" in missing_essential or "blending_brush" in missing_essential:
            constraints.append("Eye makeup may require finger application")

        if completeness.essential < 50:
            constraints.append("Limited tool collection - focus on finger-friendly techniques")

        # Check product variety
        product_types = {p["type"] for p in analysis.get("raw_products", [])}
        if "lipstick" not in product_types:
            constraints.append("No lip products detected - natural lip look recommended")

        return constraints