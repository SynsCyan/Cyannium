from ..entities.seoul_entity import SeoulEntity
from .allocation_strategy import AllocationStrategy


class ProportionalStrategy(AllocationStrategy):
    """범죄 발생 건수에 비례해 나눈다."""

    def priority(self, district: SeoulEntity, count: int) -> float:
        return district.crime_count / (2 * count + 1)
