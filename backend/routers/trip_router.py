
import json
import time
from urllib.parse import quote
from urllib.request import Request, urlopen

from fastapi import APIRouter, HTTPException, Query
from starlette.concurrency import run_in_threadpool

from models.trip_model import TripRequestPayload
from models.schemas import RecommendRequest
from services.ai_service import generate_ai_itinerary
from services.storage_service import save_payload_to_file

router = APIRouter(prefix="/api", tags=["Trip Planning"])

_GEOCODE_CACHE = {}
_LAST_GEOCODE_REQUEST = 0.0


@router.post("/recommend")
async def generate_itinerary(payload: TripRequestPayload):
    """Generate a personalized itinerary and USD budget."""
    try:
        payload_dict = payload.model_dump()
        save_payload_to_file(payload_dict)

        vibe = payload.journeyVibeAndFeedback
        route = payload.routeAndWaypointControl

        route_context = f"""
Starting point: {route.startingPoint or "Not specified"}
Final destination: {route.finalDestination or "Not specified; choose a suitable destination"}
Mandatory waypoints: {", ".join(route.waypoints) if route.waypoints else "None"}
Exact number of travellers: {vibe.numberOfPeople}
"""

        ai_request = RecommendRequest(
            prompt=f"{vibe.prompt or ''}\n\nAdditional required trip details:\n{route_context}",
            travelType=vibe.travelStyle,
            groupCategory=vibe.groupCategory,
            budgetLevel=vibe.budgetTier,
            durationDays=vibe.duration,
            transportMode=route.transportMode,
        )

        itinerary = await run_in_threadpool(
            generate_ai_itinerary,
            ai_request,
        )

        return {
            "success": True,
            "optimizedItinerary": itinerary,
            "cost_items": itinerary.get("cost_items", []),
            "budget": itinerary.get("budget", {}),
        }

    except Exception as exc:
        print(f"[ERROR] Failed to generate personalized itinerary: {exc}")
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/geocode")
async def geocode_place(
    place: str = Query(..., min_length=2, max_length=160)
):
    """Find a Sri Lankan place using OpenStreetMap Nominatim."""
    global _LAST_GEOCODE_REQUEST

    clean_place = place.strip()
    cache_key = clean_place.casefold()

    if cache_key in _GEOCODE_CACHE:
        return _GEOCODE_CACHE[cache_key]

    try:
        wait_for = 1.05 - (time.monotonic() - _LAST_GEOCODE_REQUEST)

        if wait_for > 0:
            time.sleep(wait_for)

        url = (
            "https://nominatim.openstreetmap.org/search"
            f"?q={quote(clean_place)}&format=jsonv2&limit=1&countrycodes=lk"
        )

        request = Request(
            url,
            headers={
                "User-Agent": "CeylonWise-SriLankaTravelPlanner/1.0 (local development project)",
                "Accept": "application/json",
            },
        )

        with urlopen(request, timeout=12) as response:
            results = json.loads(response.read().decode("utf-8"))

        _LAST_GEOCODE_REQUEST = time.monotonic()

        if not results:
            result = {
                "found": False,
                "place": clean_place,
            }
        else:
            result = {
                "found": True,
                "place": clean_place,
                "lat": float(results[0]["lat"]),
                "lon": float(results[0]["lon"]),
                "display_name": results[0].get(
                    "display_name",
                    clean_place,
                ),
            }

        _GEOCODE_CACHE[cache_key] = result
        return result

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Location lookup failed: {exc}",
        )
