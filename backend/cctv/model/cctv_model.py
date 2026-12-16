from pydantic import BaseModel


class CctvModel(BaseModel):
    message: str
