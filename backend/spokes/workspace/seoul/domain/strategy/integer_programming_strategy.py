import numpy as np
from scipy.optimize import Bounds, LinearConstraint, milp

from ..entities.allocation_request import AllocationRequest
from ..entities.seoul_entity import SeoulEntity
from .greedy_strategy import GreedyStrategy


class IntegerProgrammingStrategy(GreedyStrategy):
    """늘어나는 검거 건수의 합이 최대가 되는 배분을 정수계획법으로 찾는다."""

    def allocate(
        self, districts: list[SeoulEntity], request: AllocationRequest
    ) -> dict[str, int]:
        lowest, highest = request.min_per_district, request.max_per_district
        extra = request.target_count - lowest * len(districts)
        if extra == 0:
            return {district.district: lowest for district in districts}

        # 변수 하나는 "이 구에 n번째 CCTV를 놓을지(0 또는 1)"다. 뒤로 갈수록 효과가
        # 작아지므로 앞 번호부터 선택되고, 선택한 개수가 곧 배분 대수가 된다.
        gains = np.array(
            [
                [self.priority(district, count) for count in range(lowest, highest)]
                for district in districts
            ]
        )
        result = milp(
            c=-gains.ravel(),
            constraints=LinearConstraint(np.ones((1, gains.size)), extra, extra),
            integrality=np.ones(gains.size),
            bounds=Bounds(0, 1),
            # 이 문제는 미리 줄이는 단계가 오히려 5~10초 걸려서 끈다. 결과는 같다.
            options={"presolve": False},
        )
        if not result.success:
            raise RuntimeError(f"최적 배분을 찾지 못했습니다: {result.message}")
        chosen = np.rint(result.x).astype(int).reshape(gains.shape).sum(axis=1)
        return {
            district.district: lowest + int(count)
            for district, count in zip(districts, chosen)
        }
