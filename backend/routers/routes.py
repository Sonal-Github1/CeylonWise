from fastapi import APIRouter
from models.schemas import RouteOptimizeRequest
from services.routing_service import calculate_route_metrics

router = APIRouter(prefix="/api/route", tags=["routes"])

@router.post("/optimize")
async def optimize_route(req: RouteOptimizeRequest):
    metrics = calculate_route_metrics(req)
    return {
        "success": True,
        "metrics": metrics
    }