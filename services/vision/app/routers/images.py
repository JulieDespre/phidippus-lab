import asyncio

from fastapi import APIRouter, HTTPException, Request
from starlette.concurrency import run_in_threadpool

from app.core.config import MAX_UPLOAD_BYTES

from app.services.image_processor import (
    ImageProcessor,
    InvalidImageError,
)


router = APIRouter(
    prefix="/v1/images",
    tags=["images"],
)

processor = ImageProcessor()

processing_slot = asyncio.Semaphore(1)


@router.post("/process")
async def process_image(request: Request):

    if request.headers.get("content-type") != "application/octet-stream":

        raise HTTPException(
            status_code=415,
            detail="Unsupported content type.",
        )

    async with processing_slot:

        content = bytearray()

        async for chunk in request.stream():

            if len(content) + len(chunk) > MAX_UPLOAD_BYTES:

                raise HTTPException(
                    status_code=413,
                    detail="File too large.",
                )

            content.extend(chunk)

        try:
            return await run_in_threadpool(
                processor.process,
                bytes(content),
            )

        except InvalidImageError as exception:

            raise HTTPException(
                status_code=422,
                detail=str(exception),
            ) from exception