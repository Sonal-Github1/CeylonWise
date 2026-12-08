
import json
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from groq import Groq

BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")


def _get_duration_days(value):
    match = re.search(r"\d+", str(value or "5"))
    return max(1, int(match.group())) if match else 5


def _get_traveller_count(prompt):
    match = re.search(
        r"Exact number of travellers:\s*(\d+)",
        str(prompt or ""),
        re.IGNORECASE,
    )
    return max(1, int(match.group(1))) if match else 1


def generate_ai_itinerary(req):
    """Generate a personalized Sri Lankan itinerary with USD budget estimates."""

    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError(
            "GROQ_API_KEY is missing. Add it to backend/.env."
        )

    client = Groq(api_key=api_key)

    duration = _get_duration_days(req.durationDays)
    travellers = _get_traveller_count(req.prompt)

    accommodation_nights = max(0, duration - 1)

    system_instruction = """
You are CeylonWise, an expert AI travel planner for Sri Lanka.

Create a genuinely personalized itinerary using ALL user preferences.

Consider:
- Written request
- Travel style
- Group type
- Exact number of travellers
- Budget tier
- Duration
- Transport mode
- Starting point
- Final destination
- All mandatory waypoints

ITINERARY RULES:
1. Recommend real, recognizable places in Sri Lanka.
2. Match destinations to the travel style and written request.
3. Return exactly the requested number of days.
4. Respect the transport mode and realistic travel distances.
5. Start and finish at the requested places when provided.
6. Include every mandatory waypoint.
7. Avoid unrealistic travel schedules.
8. Return 3 to 8 distinct map-ready destinations.
9. Every recommended location must appear in the day plan.

BUDGET RULES:
1. All budget amounts MUST be in USD.
2. Never use LKR, EUR, GBP or other currencies.
3. Estimate realistic Sri Lankan travel costs.
4. Consider the exact traveller count, duration, budget tier and transport mode.
5. Budget-Friendly should use economical accommodation, food and transport.
6. Moderate should use comfortable mid-range options.
7. Luxury should use premium options.
8. Accommodation cost must represent the WHOLE GROUP for ONE NIGHT.
9. Transport cost must represent the WHOLE GROUP for the ENTIRE TRIP.
10. Food cost must represent the WHOLE GROUP for ONE DAY.
11. Activities cost must represent the WHOLE GROUP for the ENTIRE TRIP.
12. Do not multiply group costs by the number of travellers again.
13. Use numeric values only for costs.
14. These are estimates, not confirmed booking prices.

Return valid JSON only, with exactly these top-level fields:

{
  "title": "Personalized journey title",
  "summary": "Short explanation of the journey",
  "locations": [
    {
      "name": "Place name",
      "category": "Heritage / Nature / Wildlife / Beach / Viewpoint / Adventure / Other",
      "description": "Why this place suits the user",
      "highlights": ["Highlight 1", "Highlight 2"],
      "day": 1
    }
  ],
  "days": [
    {
      "day": 1,
      "title": "Day title",
      "activities": ["Activity 1", "Activity 2"]
    }
  ],
  "cost_items": [
    {
      "id": "accommodation",
      "name": "Accommodation & Stay",
      "cost": 0,
      "days": 1
    },
    {
      "id": "transport",
      "name": "Transport & Fuel / Passes",
      "cost": 0,
      "days": 1
    },
    {
      "id": "food",
      "name": "Food & Local Dining",
      "cost": 0,
      "days": 1
    },
    {
      "id": "activities",
      "name": "Activities & Park Entry Fees",
      "cost": 0,
      "days": 1
    }
  ]
}

IMPORTANT COST FORMAT:
- cost = estimated USD cost for the entire group for the specified period.
- Accommodation cost is per night.
- Transport cost is for the entire trip, not per day.
- Food cost is per day.
- Activities cost is for the entire trip.
- Return positive numeric costs.
- Do not include currency symbols.
- Do not return markdown or explanations outside JSON.
"""

    user_prompt = f"""
Create the itinerary and budget using these exact selections.

Written request and route details:
{req.prompt or "No additional written request"}

Travel style:
{req.travelType or "Cultural & Heritage"}

Travel group:
{req.groupCategory or "Couple"}

Exact number of travellers:
{travellers}

Budget tier:
{req.budgetLevel or "Moderate"}

Duration:
{duration} days

Accommodation nights:
{accommodation_nights} nights

Transport mode:
{req.transportMode or "car"}

The cost_items must represent the total estimated cost for all
{travellers} traveller(s), in USD.

Cost calculation requirements:
- Accommodation: whole group cost per night.
- Transport: whole group cost for the entire trip.
- Food: whole group cost per day.
- Activities: whole group cost for the entire trip.

Return exactly {duration} day objects.
"""

    try:
        completion = client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "openai/gpt-oss-120b"),
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.5,
            response_format={"type": "json_object"},
        )

        content = completion.choices[0].message.content
        if not content:
            raise ValueError("Groq returned an empty response.")

        itinerary = json.loads(content)

        for field in ("title", "summary", "locations", "days", "cost_items"):
            if field not in itinerary:
                raise ValueError(
                    f"Groq response is missing required field: {field}"
                )

        if not isinstance(itinerary["locations"], list) or not itinerary["locations"]:
            raise ValueError("Groq did not return recommended locations.")

        if not isinstance(itinerary["days"], list) or not itinerary["days"]:
            raise ValueError("Groq did not return a day-by-day itinerary.")

        if not isinstance(itinerary["cost_items"], list):
            raise ValueError("Groq returned an invalid budget breakdown.")

        # Correct budget categories and their calculation periods.
        required_categories = {
            "accommodation": (
                "Accommodation & Stay",
                accommodation_nights,
            ),
            "transport": (
                "Transport & Fuel / Passes",
                1,
            ),
            "food": (
                "Food & Local Dining",
                duration,
            ),
            "activities": (
                "Activities & Park Entry Fees",
                1,
            ),
        }

        received_items = {
            str(item.get("id", "")).lower(): item
            for item in itinerary["cost_items"]
            if isinstance(item, dict)
        }

        cost_items = []

        for category_id, (category_name, category_days) in required_categories.items():
            item = received_items.get(category_id, {})

            try:
                cost = max(0, float(item.get("cost", 0)))
            except (TypeError, ValueError):
                cost = 0

            cost_items.append({
                "id": category_id,
                "name": category_name,
                "cost": round(cost, 2),
                "days": category_days,
            })

        # Calculate the total group budget.
        total_usd = round(
            sum(item["cost"] * item["days"] for item in cost_items),
            2,
        )

        itinerary["cost_items"] = cost_items

        itinerary["budget"] = {
            "currency": "USD",
            "travellers": travellers,
            "total_group_cost": total_usd,
            "cost_per_person": round(total_usd / travellers, 2),
        }

        return itinerary

    except Exception as exc:
        print(f"[GROQ AI ERROR] {exc}")
        raise
