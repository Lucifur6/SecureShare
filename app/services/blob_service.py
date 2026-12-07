import json
import logging
import mimetypes
import os
from typing import Dict, Optional, Tuple

from app.core.config import settings

logger = logging.getLogger("secureshare.storage")

try:
    from supabase import Client, create_client
    SUPABASE_SDK_AVAILABLE = True
except ImportError:
    SUPABASE_SDK_AVAILABLE = False
    logger.warning("Supabase SDK is not installed.")


class SupabaseStorageService:
    """
    Supabase Storage service managing private bucket file operations.
    Security controls:
    - Bucket access is strictly PRIVATE (public=False).
    - Objects are stored under random UUID keys.
    - Downloads use short-lived time-restricted Signed URLs.
    - Seamlessly falls back to local storage sandbox if Supabase credentials are not configured.
    """

    def __init__(self):
        self.bucket_name = settings.SUPABASE_STORAGE_BUCKET
        self.supabase: Optional["Client"] = None
        self.use_local_fallback = False
        self._initialize_storage()

    def _initialize_storage(self) -> None:
        """Initialize Supabase Storage Client or setup local storage fallback."""
        if SUPABASE_SDK_AVAILABLE and settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY:
            try:
                self.supabase = create_client(
                    settings.SUPABASE_URL,
                    settings.SUPABASE_SERVICE_ROLE_KEY,
                )
                # Ensure private bucket exists
                buckets = self.supabase.storage.list_buckets()
                bucket_names = [
                    b.name if hasattr(b, "name") else b.get("name") for b in buckets
                ]
                if self.bucket_name not in bucket_names:
                    logger.info(f"Creating private Supabase bucket: '{self.bucket_name}'")
                    self.supabase.storage.create_bucket(
                        self.bucket_name,
                        options={"public": False},
                    )
                logger.info(f"Connected to Supabase Storage bucket '{self.bucket_name}'.")
                return
            except Exception as exc:
                if settings.ENVIRONMENT == "production":
                    logger.error(f"Production Supabase Storage initialization failed: {exc}")
                    raise
                logger.warning(
                    f"Supabase Storage connection failed: {exc}. "
                    "Falling back to local secure storage sandbox."
                )

        # Fallback to local storage
        self.use_local_fallback = True
        self.local_dir = os.path.join(settings.LOCAL_STORAGE_DIR, self.bucket_name)
        os.makedirs(self.local_dir, exist_ok=True)
        logger.info(f"Initialized local storage sandbox at '{self.local_dir}'.")

    def upload_file(
        self,
        file_content: bytes,
        blob_name: str,
        content_type: str,
        metadata: Dict[str, str],
    ) -> str:
        """
        Upload file content to private Supabase Storage bucket.
        Returns the canonical object path reference.
        """
        if not self.use_local_fallback and self.supabase:
            try:
                self.supabase.storage.from_(self.bucket_name).upload(
                    path=blob_name,
                    file=file_content,
                    file_options={
                        "content-type": content_type,
                        "upsert": "true",
                    },
                )
                logger.info(
                    f"Successfully uploaded object '{blob_name}' to Supabase bucket '{self.bucket_name}'."
                )
                return f"supabase://{self.bucket_name}/{blob_name}"
            except Exception as exc:
                logger.error(f"Error uploading object to Supabase Storage: {exc}")
                raise

        # Local storage fallback
        file_path = os.path.join(self.local_dir, blob_name)
        meta_path = f"{file_path}.meta.json"

        with open(file_path, "wb") as f:
            f.write(file_content)

        meta_payload = {
            "content_type": content_type,
            "metadata": metadata,
        }
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(meta_payload, f, indent=2)

        return f"/api/v1/files/download/{blob_name}"

    def generate_download_url(self, blob_name: str, expiry_minutes: int = 15) -> str:
        """
        Generate a secure short-lived Signed URL for private objects.
        If using local fallback, returns internal secure download endpoint.
        """
        if not self.use_local_fallback and self.supabase:
            try:
                expires_in_seconds = expiry_minutes * 60
                response = self.supabase.storage.from_(self.bucket_name).create_signed_url(
                    path=blob_name,
                    expires_in=expires_in_seconds,
                )
                signed_url = (
                    response.get("signedURL")
                    or response.get("signed_url")
                    or (response.get("data") or {}).get("signedUrl")
                )
                if signed_url:
                    if signed_url.startswith("/"):
                        return f"{settings.SUPABASE_URL.rstrip('/')}/storage/v1{signed_url}"
                    return signed_url
            except Exception as exc:
                logger.warning(
                    f"Could not generate Supabase Signed URL: {exc}. Returning standard download path."
                )
                return f"/api/v1/files/download/{blob_name}"

        return f"/api/v1/files/download/{blob_name}"

    def download_file(self, blob_name: str) -> Tuple[bytes, str]:
        """
        Download object bytes and infer content_type from storage.
        """
        if not self.use_local_fallback and self.supabase:
            data = self.supabase.storage.from_(self.bucket_name).download(blob_name)
            guessed_type, _ = mimetypes.guess_type(blob_name)
            content_type = guessed_type or "application/octet-stream"
            return data, content_type

        file_path = os.path.join(self.local_dir, blob_name)
        if not os.path.exists(file_path):
            raise FileNotFoundError(f"Object '{blob_name}' does not exist.")

        with open(file_path, "rb") as f:
            data = f.read()

        meta_path = f"{file_path}.meta.json"
        content_type = "application/octet-stream"
        if os.path.exists(meta_path):
            with open(meta_path, "r", encoding="utf-8") as f:
                meta = json.load(f)
                content_type = meta.get("content_type", content_type)

        return data, content_type

    def delete_file(self, blob_name: str) -> bool:
        """Delete object from Supabase Storage bucket."""
        if not self.use_local_fallback and self.supabase:
            try:
                self.supabase.storage.from_(self.bucket_name).remove([blob_name])
                return True
            except Exception as exc:
                logger.error(f"Error deleting object '{blob_name}' from Supabase Storage: {exc}")
                return False

        file_path = os.path.join(self.local_dir, blob_name)
        meta_path = f"{file_path}.meta.json"
        deleted = False
        if os.path.exists(file_path):
            os.remove(file_path)
            deleted = True
        if os.path.exists(meta_path):
            os.remove(meta_path)
        return deleted


blob_service = SupabaseStorageService()