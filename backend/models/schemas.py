
from pydantic import BaseModel
from typing import List, Optional, Any

class RecommendRequest(BaseModel):
    prompt: str
    groupType: Optional[str] = None
    budgetLevel: Optional[Any] = None
    travelType: Optional[str] = None
    groupCategory: Optional[str] = None
    durationDays: Optional[str] = None
    transportMode: Optional[str] = None


class RouteOptimizeRequest(BaseModel):
    startPoint: str
    destination: str
    transportMode: str
    waypoints: List[str]
