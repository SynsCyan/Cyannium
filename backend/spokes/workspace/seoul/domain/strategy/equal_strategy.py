from ..entities.seoul_entity import SeoulEntity
from .allocation_strategy import AllocationStrategy


class EqualStrategy(AllocationStrategy):
    """모든 구에 같은 대수를 나눈다."""

    def priority(self, district: SeoulEntity, count: int) -> float:
        return -count
