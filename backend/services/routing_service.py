def calculate_route_metrics(req):
    # Base calculation using waypoints count
    base_km = 120 + (len(req.waypoints) * 65)
    
    # Transport speed modifier
    multiplier = 1.0
    if req.transportMode == 'train':
        multiplier = 1.2  # Scenic train routes take slightly longer
    elif req.transportMode == 'bus':
        multiplier = 1.35
        
    hours = round((base_km / 45) * multiplier, 1)
    
    return {
        "totalDistanceKm": base_km,
        "estimatedDurationHours": hours,
        "totalStops": len(req.waypoints) + 2
    }