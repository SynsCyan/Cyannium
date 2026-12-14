from pydantic import BaseModel


class featureModel:

    def __init__(self):
        pass


# POST /features/upload 응답. 키는 프론트 FileUploadResponse 타입과 일치해야 한다.
class FileUploadResponse(BaseModel):
    file_name: str
    size_bytes: int
