from typing import Literal

from pydantic import BaseModel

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
