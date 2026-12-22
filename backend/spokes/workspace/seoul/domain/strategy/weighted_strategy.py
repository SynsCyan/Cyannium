from ..entities.seoul_entity import SeoulEntity
from .allocation_strategy import AllocationStrategy


class WeightedStrategy(AllocationStrategy):
    """미검거 건수를 가중치로 삼아 그에 비례해 나눈다."""

    def priority(self, district: SeoulEntity, count: int) -> float:
        return self.uncleared(district) / (2 * count + 1)
