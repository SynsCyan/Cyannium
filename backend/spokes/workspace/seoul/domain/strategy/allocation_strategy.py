from abc import ABC, abstractmethod
from heapq import heapify, heappop, heappush

from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_entity import SeoulEntity


class AllocationStrategy(ABC):
    """모든 구에 최소 대수를 준 뒤, 남은 CCTV를 우선순위가 높은 구에 한 대씩 나눈다."""

    @abstractmethod
    def priority(self, district: SeoulEntity, count: int) -> float:
        """count대를 받은 구가 한 대를 더 받을 우선순위. 클수록 먼저 받는다."""

    def allocate(
        self, districts: list[SeoulEntity], request: AllocationRequest
    ) -> dict[str, int]:
        """구 이름별 배분 대수. 조건이 배분할 수 있는지는 미리 확인해야 한다."""
        counts = [request.min_per_district] * len(districts)
        queue = [
            (-self.priority(district, counts[index]), index)
            for index, district in enumerate(districts)
            if counts[index] < request.max_per_district
        ]
        heapify(queue)
        for _ in range(request.target_count - sum(counts)):
            _, index = heappop(queue)
            counts[index] += 1
            if counts[index] < request.max_per_district:
                priority = self.priority(districts[index], counts[index])
                heappush(queue, (-priority, index))
        return {
            district.district: count for district, count in zip(districts, counts)
        }

    @staticmethod
    def uncleared(district: SeoulEntity) -> int:
        """미검거 건수. 이전 해 사건의 검거로 검거가 더 많은 구는 0으로 본다."""
        return max(district.crime_count - district.arrest_count, 0)

    @classmethod
    def added_arrests(cls, district: SeoulEntity, count: int) -> float:
        """count대를 더 설치할 때 늘어나는 검거 건수.

        미검거가 CCTV 수에 반비례한다는 가정이다. 자료에서 확인된 효과가 아니다.
        """
        return cls.uncleared(district) * count / (district.cctv_count + count)
