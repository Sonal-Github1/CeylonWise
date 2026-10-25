from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import recommendations, routes

app = FastAPI(title="CeylonWise FastAPI Backend", version="1.0.0")

# Enable CORS for Next.js frontend running on port 3000
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recommendations.router)
app.include_router(routes.router)

@app.get("/")
def read_root():
    return {"message": "CeylonWise Backend is active and running!"}