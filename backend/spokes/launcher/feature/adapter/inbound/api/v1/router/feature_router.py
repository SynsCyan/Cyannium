from pathlib import Path

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from ......domain.entities.feature_entity import HandlingMethod
from ..schema.feature_schema import CsvProfileResponse, FileUploadResponse
from ......use_cases.interactors.feature_interactor import ALLOWED_EXTENSIONS, FeatureInteractor

router = APIRouter()
feature_service = FeatureInteractor()

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10MB


@router.get("/feature")
def feature():
    return {"message": "Feature engineering page"}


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
async def profile_file(
    file: UploadFile = File(...), exclude_totals: bool = Form(False)
):
    file_name, content = await read_upload(file)
    try:
        return feature_service.profile_file(file_name, content, exclude_totals)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error


@router.post("/features/csv", response_model=FileUploadResponse)
async def save_csv(
    file: UploadFile = File(...),
    columns: list[str] = Form(default_factory=list),
    methods: list[HandlingMethod] = Form(default_factory=list),
    exclude_totals: bool = Form(False),
):
    file_name, content = await read_upload(file)
    try:
        return feature_service.save_csv(
            file_name, content, columns, methods, exclude_totals
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
