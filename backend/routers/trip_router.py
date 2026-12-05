from fastapi import APIRouter, HTTPException
from models.trip_model import TripRequestPayload
from services.storage_service import save_payload_to_file

router = APIRouter(prefix="/api", tags=["Trip Planning"])

@router.post("/recommend")
async def generate_itinerary(payload: TripRequestPayload):
    try:
        # Convert Pydantic model to dictionary and save to disk
        payload_dict = payload.model_dump()
        file_path = save_payload_to_file(payload_dict)
        
        print(f"[SUCCESS] Saved incoming payload to: {file_path}")

        # Return structured response to unblur the UI on Next.js
        return {
            "success": True,
            "optimizedItinerary": {
                "title": f"{payload.journeyVibeAndFeedback.duration} Custom Journey",
                "summary": f"Tailored route starting from {payload.routeAndWaypointControl.startingPoint} towards {payload.routeAndWaypointControl.finalDestination}, optimized for your selected parameters.",
            }
        }
    except Exception as e:
        print(f"[ERROR] Failed to process trip request: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))