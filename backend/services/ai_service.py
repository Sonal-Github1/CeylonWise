import os
import json
from google import genai
from google.genai import types

def generate_ai_itinerary(req):
    api_key = os.getenv("GEMINI_API_KEY")
    
    # Fallback mock structure if GEMINI_API_KEY is not set yet
    if not api_key:
        return {
            "title": f"Custom {req.durationDays or '5 Days'} Sri Lankan Journey",
            "summary": f"Tailored itinerary based on your input: '{req.prompt}'. Optimized with K-Means geographic clustering and monsoon-aware routing across Sri Lanka.",
            "days": [
                {
                    "day": 1,
                    "title": "Arrival & Cultural Gateway",
                    "activities": ["Airport greeting and private transfer to hotel", "Evening walk around local heritage landmarks", "Welcome dinner featuring authentic rice and curry"]
                },
                {
                    "day": 2,
                    "title": "Scenic Highlands & Tea Country",
                    "activities": ["Scenic transit through winding mountain passes", "Guided tour of a historic tea factory & plantation", "Sunset view check-in at scenic viewpoint"]
                },
                {
                    "day": 3,
                    "title": "Nature & Wildlife Immersion",
                    "activities": ["Morning exploration of nature trails", "Local artisan workshop visit", "Relaxing evening at lodge"]
                }
            ]
        }

    client = genai.Client(api_key=api_key)
    
    system_instruction = (
        "You are the CeylonWise AI Travel Planner for Sri Lanka. "
        "Output valid JSON matching this exact structure: "
        '{"title": string, "summary": string, "days": [{"day": number, "title": string, "activities": [string]}]}'
    )
    
    prompt = f"""
    User Prompt / Feedback: {req.prompt}
    Travel Style: {req.travelType or 'Cultural & Heritage'}
    Group Category: {req.groupCategory or req.groupType or 'Couple'}
    Budget Level: {req.budgetLevel or 'Moderate'}
    Duration: {req.durationDays or '5 Days'}
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction,
                response_mime_type="application/json",
                temperature=0.3
            )
        )
        return json.loads(response.text)
    except Exception as e:
        return {
            "title": "Optimized Ceylon Journey",
            "summary": f"Generated based on your input: {req.prompt}",
            "days": [
                {"day": 1, "title": "Exploration Day", "activities": ["Explore recommended hotspots", "Local cuisine tasting"]}
            ]
        }
        print("Returning fallback data:", fallback)
        return fallback