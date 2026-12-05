from pydantic import BaseModel
from typing import List, Optional

class JourneyVibe(BaseModel):
    prompt: str
    travelStyle: str
    groupCategory: str
    numberOfPeople: int
    budgetTier: str
    duration: str

class RouteControl(BaseModel):
    transportMode: str
    startingPoint: str
    finalDestination: str
    waypoints: List[str]

class TripRequestPayload(BaseModel):
    journeyVibeAndFeedback: JourneyVibe
    routeAndWaypointControl: RouteControl
    timestamp: Optional[str] = None