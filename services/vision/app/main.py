from fastapi import FastAPI

from app.routers.images import router as images_router

app = FastAPI(
    title="Phidippus Lab - Vision Service",
    version="0.1.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)

app.include_router(images_router)

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "vision",
    }