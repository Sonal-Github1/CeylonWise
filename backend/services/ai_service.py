
import os
import json
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from backend/.env
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


def generate_ai_itinerary(req):

    # Get Groq API Key
    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError(
            "GROQ_API_KEY is missing. Please check backend/.env"
        )

    # Initialize Groq Client
    client = Groq(api_key=api_key)

    # System Instructions
    system_instruction = """
    You are CeylonWise, an AI Travel Planner specialized in Sri Lanka.

    Your task is to create personalized travel itineraries
    based on the user's preferences.

    Follow these rules:

    1. Recommend real tourist destinations in Sri Lanka.
    2. Consider the user's travel style.
    3. Consider the user's budget.
    4. Consider the group type.
    5. Follow the requested travel duration.
    6. Organize activities day by day.
    7. Include realistic travel plans.
    8. Avoid repeating the same activities.
    9. Provide practical and attractive recommendations.
    10. If destinations are not specified, recommend suitable destinations in Sri Lanka.
    11. Consider the selected transport mode when planning journeys.
    12. Avoid unrealistic travel distances within a single day.
    13. Recommend destinations that match the user's budget and travel style.
    14. Distribute activities realistically across the requested duration.
    15. Do not invent tourist attractions, hotels, or transport services.

    Return valid JSON using exactly this structure:

    {
        "title": "Journey title",
        "summary": "Journey description",
        "days": [
            {
                "day": 1,
                "title": "Day title",
                "activities": [
                    "Activity 1",
                    "Activity 2",
                    "Activity 3"
                ]
            }
        ]
    }

    Return JSON only. Do not include Markdown formatting.
    """

     
    # User Preferences
    prompt = f"""
    Create a personalized Sri Lankan travel itinerary.

    User Prompt:
    {req.prompt}

    Travel Style:
    {req.travelType or 'Cultural & Heritage'}

    Group Type:
    {req.groupCategory or req.groupType or 'Couple'}

    Budget Level:
    {req.budgetLevel or 'Moderate'}

    Travel Duration:
    {req.durationDays or '5 Days'}

    Transport Mode:
    {req.transportMode or 'Public Transport'}

    Recommend suitable destinations and activities based on
    the user's preferences.

    If the user has not specified destinations, select the
    most suitable destinations in Sri Lanka.

    Consider realistic travel distances, transport options,
    budget suitability, and the requested duration.

    Create a practical day-by-day itinerary.
    """

    try:

        # Generate AI Itinerary using Groq
        completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": system_instruction
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )

        # Get AI Response
        content = completion.choices[0].message.content

        if not content:
            raise ValueError("Groq returned an empty response.")

        # Convert JSON response into Python dictionary
        itinerary = json.loads(content)

        # Validate required response fields
        required_fields = ["title", "summary", "days"]

        for field in required_fields:
            if field not in itinerary:
                raise ValueError(
                    f"Groq response is missing required field: {field}"
                )

        return itinerary

    except Exception as e:

        print("Groq API Error:", str(e))

        raise
