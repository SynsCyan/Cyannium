from typing import Literal

from pydantic import BaseModel, Field


class AllocationRequest(BaseModel):
    """화면의 시뮬레이션 설정에서 보낸 CCTV 배분 조건."""

    year: int = Field(ge=2026, le=2100)
    target_count: int = Field(ge=0, le=5000)
    min_per_district: int = Field(ge=0, le=200)
    max_per_district: int = Field(ge=0, le=200)
    # strategy 폴더의 배분 전략 이름
    strategy: Literal[
        "equal", "proportional", "weighted", "greedy", "integer_programming"
    ]
