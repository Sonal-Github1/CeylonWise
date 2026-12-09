
from fastapi import APIRouter, HTTPException
from models.schemas import RecommendRequest
from services.ai_service import generate_ai_itinerary

router = APIRouter(prefix="/api", tags=["recommendations"])


@router.post("/recommend")
async def recommend_itinerary(req: RecommendRequest):
    try:
        itinerary = generate_ai_itinerary(req)

        return {
            "success": True,
            "optimizedItinerary": itinerary,
            "metrics": {
                "totalDistanceKm": 0,
                "estimatedDurationHours": 0,
                "totalStops": sum(
                    len(location.get("waypoints", []))
                    for location in itinerary.get("locations", [])
                    if isinstance(location, dict)
                )
            }
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
