from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class EqualStrategy(AllocationStrategy):
    """모든 구에 같은 대수를 나눈다."""

    def priority(self, district: SeoulModel, count: int) -> float:
        return -count
