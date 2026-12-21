from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class GreedyStrategy(AllocationStrategy):
    """한 대를 더 놓을 때 검거가 가장 많이 늘어나는 구부터 나눈다."""

    def priority(self, district: SeoulModel, count: int) -> float:
        return self.added_arrests(district, count + 1) - self.added_arrests(
            district, count
        )
