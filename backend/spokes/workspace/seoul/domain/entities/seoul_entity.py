from pydantic import BaseModel, Field


class SeoulEntity(BaseModel):
    """자치구 한 곳의 CCTV·범죄·인구. 열 구성은 derived_data/_merge.csv와 같다."""

    # GET /seoul이 쓰는 안내 문구. 자치구 자료에는 넣지 않는다.
    message: str | None = None

    district: str | None = None
    cctv_count: int | None = Field(default=None, ge=0)
    crime_count: int | None = Field(default=None, ge=0)
    arrest_count: int | None = Field(default=None, ge=0)
    population: int | None = Field(default=None, ge=0)
