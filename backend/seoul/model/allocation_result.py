from pydantic import BaseModel


class AllocationResult(BaseModel):
    """CCTV 배분 결과. 예상 검거율은 AllocationStrategy의 가정으로 계산한 값이다."""

    year: int
    strategy: str
    # 구 이름별 새로 설치할 대수
    allocations: dict[str, int]
    current_arrest_rate: float
    expected_arrest_rate: float
