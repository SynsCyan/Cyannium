from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile
from titanic.model.titanic_model import CsvProfileResponse
from feature.model.feature_model import FileUploadResponse
from feature.service.feature_service import ALLOWED_EXTENSIONS, FeatureService

router = APIRouter()
feature_service = FeatureService()

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10MB


async def read_upload(file: UploadFile) -> tuple[str, bytes]:
    # 확장자(CSV·엑셀)와 크기를 확인하고 파일 이름과 내용을 돌려준다.
    file_name = file.filename or ""
    if Path(file_name).suffix.lower() not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="CSV 또는 엑셀(.xlsx, .xls) 파일만 업로드할 수 있습니다.",
        )

    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="파일 크기는 10MB 이하여야 합니다.")
    return file_name, content


@router.post("/features/upload", response_model=FileUploadResponse)
async def upload_file(file: UploadFile = File(...)):
    file_name, content = await read_upload(file)
    try:
        return feature_service.save_file(file_name, content)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/features/profile", response_model=CsvProfileResponse)
async def profile_file(file: UploadFile = File(...)):
    file_name, content = await read_upload(file)
    try:
        return feature_service.profile_file(file_name, content)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
