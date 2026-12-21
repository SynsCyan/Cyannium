from typing import Literal

from pydantic import BaseModel

from spokes.titanic.adapter.inbound.api.v1.schema.titanic_schema import FeatureProfile

# 컬럼 처리 방법. 값은 프론트 HANDLING_METHODS와 일치해야 한다.
HandlingMethod = Literal[
    "keep",
    "drop",
    "fill_median",
    "fill_mode",
    "binning",
    "label_encoding",
    "one_hot_encoding",
    "extract_title",
    "clip_outliers",
]


class featureModel:

    def __init__(self):
        pass


# POST /features/upload 응답. 키는 프론트 FileUploadResponse 타입과 일치해야 한다.
class FileUploadResponse(BaseModel):
    file_name: str
    size_bytes: int


# POST /features/profile 응답
class CsvProfileResponse(BaseModel):
    file_name: str
    row_count: int
    # 엑셀에서 표가 아니라 제외한 제목·설명 줄 수
    skipped_row_count: int
    # 파일에 있는 합계 행 수. 합계 행을 제외하고 분석해도 바뀌지 않는다.
    total_row_count: int
    column_count: int
    features: list[FeatureProfile]
    # 앞부분 원본 값. 열 순서는 features와 같고 빈 칸은 None이다.
    preview_rows: list[list[str | None]]
