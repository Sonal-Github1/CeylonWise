from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.trip_router import router as trip_router

app = FastAPI(title="CeylonWise Backend")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the modular router
app.include_router(trip_router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)