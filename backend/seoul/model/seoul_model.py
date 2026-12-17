from pydantic import BaseModel


class SeoulModel(BaseModel):
    message: str
