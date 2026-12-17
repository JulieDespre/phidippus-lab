import base64
import hashlib
import warnings

from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError

from app.core.config import (
    ALLOWED_IMAGE_FORMATS,
    JPEG_QUALITY,
    MAX_IMAGE_HEIGHT,
    MAX_IMAGE_PIXELS,
    MAX_IMAGE_WIDTH,
    MAX_PROCESSED_BYTES,
    MAX_PROCESSED_DIMENSION,
    MAX_UPLOAD_BYTES,
    THUMBNAIL_DIMENSION,
    THUMBNAIL_QUALITY,
)


Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS

warnings.filterwarnings(
    "error",
    category=Image.DecompressionBombWarning,
)


class InvalidImageError(Exception):
    pass


class ImageProcessor:

    def process(self, content: bytes) -> dict:

        if not content:
            raise InvalidImageError("Empty file.")

        if len(content) > MAX_UPLOAD_BYTES:
            raise InvalidImageError("File too large.")

        try:
            with Image.open(
                BytesIO(content),
                formats=ALLOWED_IMAGE_FORMATS,
            ) as source:

                source_format = source.format

                self._validate_dimensions(source)
                self._validate_frames(source)

                source.verify()

            with Image.open(
                BytesIO(content),
                formats=ALLOWED_IMAGE_FORMATS,
            ) as source:

                self._validate_dimensions(source)
                self._validate_frames(source)

                source.load()

                oriented = ImageOps.exif_transpose(source)

                clean = self._remove_metadata(oriented)

                original_width, original_height = clean.size

                clean.thumbnail(
                    (
                        MAX_PROCESSED_DIMENSION,
                        MAX_PROCESSED_DIMENSION,
                    ),
                    Image.Resampling.LANCZOS,
                )

                safe_image = self._encode_jpeg(
                    clean,
                    JPEG_QUALITY,
                )

                thumbnail = clean.copy()

                thumbnail.thumbnail(
                    (
                        THUMBNAIL_DIMENSION,
                        THUMBNAIL_DIMENSION,
                    ),
                    Image.Resampling.LANCZOS,
                )

                thumbnail_data = self._encode_jpeg(
                    thumbnail,
                    THUMBNAIL_QUALITY,
                )

                return {
                    "source_format": source_format,

                    "original_width_px": original_width,
                    "original_height_px": original_height,

                    "width_px": clean.width,
                    "height_px": clean.height,

                    "mime_type": "image/jpeg",

                    "sha256": hashlib.sha256(
                        safe_image
                    ).hexdigest(),

                    "size_bytes": len(safe_image),

                    "safe_image": base64.b64encode(
                        safe_image
                    ).decode("ascii"),

                    "thumbnail": base64.b64encode(
                        thumbnail_data
                    ).decode("ascii"),
                }

        except (
            UnidentifiedImageError,
            Image.DecompressionBombError,
            Image.DecompressionBombWarning,
            OSError,
            SyntaxError,
            ValueError,
        ) as exception:

            raise InvalidImageError(
                "Invalid or unsupported image."
            ) from exception

    @staticmethod
    def _validate_dimensions(image: Image.Image) -> None:

        width, height = image.size

        if (
            width <= 0
            or height <= 0
            or width > MAX_IMAGE_WIDTH
            or height > MAX_IMAGE_HEIGHT
            or width * height > MAX_IMAGE_PIXELS
        ):
            raise InvalidImageError(
                "Image dimensions exceed allowed limits."
            )

    @staticmethod
    def _validate_frames(image: Image.Image) -> None:

        if getattr(image, "n_frames", 1) != 1:
            raise InvalidImageError(
                "Animated images are not supported."
            )

    @staticmethod
    def _remove_metadata(image: Image.Image) -> Image.Image:

        rgba = image.convert("RGBA")

        clean = Image.new(
            "RGB",
            image.size,
            (255, 255, 255),
        )

        clean.paste(
            rgba,
            mask=rgba.getchannel("A"),
        )

        return clean

    @staticmethod
    def _encode_jpeg(
        image: Image.Image,
        quality: int,
    ) -> bytes:

        output = BytesIO()

        image.save(
            output,
            format="JPEG",
            quality=quality,
            exif=b"",
            icc_profile=None,
        )

        content = output.getvalue()

        if len(content) > MAX_PROCESSED_BYTES:
            raise InvalidImageError(
                "Processed image exceeds allowed size."
            )

        return content