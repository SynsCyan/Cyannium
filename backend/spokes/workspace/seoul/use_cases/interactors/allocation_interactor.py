from ...domain.entities.allocation_request import AllocationRequest

DISTRICT_COUNT = 25


class AllocationInteractor:
    def check_request(self, request: AllocationRequest) -> AllocationRequest:
        """25개 구에 나눌 수 있는 조건인지 확인한다. 배분 계산은 하지 않는다."""
        if request.min_per_district > request.max_per_district:
            raise ValueError("자치구별 최소가 최대보다 클 수 없습니다.")

        lowest = request.min_per_district * DISTRICT_COUNT
        highest = request.max_per_district * DISTRICT_COUNT
        if not lowest <= request.target_count <= highest:
            raise ValueError(
                f"이 최소·최대로는 {lowest:,}~{highest:,}대만 배분할 수 있습니다."
            )
        return request
