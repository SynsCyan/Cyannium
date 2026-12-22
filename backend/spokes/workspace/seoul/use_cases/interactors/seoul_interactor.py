from pathlib import Path

import pandas as pd

from ...domain.builder.allocation_builder import AllocationBuilder
from ...domain.entities.allocation_request import AllocationRequest
from ...domain.entities.allocation_result import AllocationResult
from ...domain.entities.seoul_entity import SeoulEntity
from ...domain.strategy.allocation_strategy import AllocationStrategy
from ...domain.strategy.equal_strategy import EqualStrategy
from ...domain.strategy.greedy_strategy import GreedyStrategy
from ...domain.strategy.integer_programming_strategy import IntegerProgrammingStrategy
from ...domain.strategy.proportional_strategy import ProportionalStrategy
from ...domain.strategy.weighted_strategy import WeightedStrategy
from .allocation_interactor import AllocationInteractor

DERIVED_DIR = Path(__file__).resolve().parent.parent.parent / "data" / "derived_data"
MERGE_FILE = DERIVED_DIR / "_merge.csv"
# map_service가 미리 만들어 둔 지도. 서버에는 folium이 없어도 된다.
MAP_FILE = DERIVED_DIR / "seoul_map.html"

# 이름은 AllocationRequest의 strategy와 같다.
STRATEGIES: dict[str, AllocationStrategy] = {
    "equal": EqualStrategy(),
    "proportional": ProportionalStrategy(),
    "weighted": WeightedStrategy(),
    "greedy": GreedyStrategy(),
    "integer_programming": IntegerProgrammingStrategy(),
}


class SeoulInteractor:
    def get_seoul(self) -> SeoulEntity:
        return SeoulEntity(message="Seoul page")

    def get_map_file(self) -> Path:
        if not MAP_FILE.is_file():
            raise FileNotFoundError("서울 지도 파일이 없습니다.")
        return MAP_FILE

    def allocate(self, request: AllocationRequest) -> AllocationResult:
        """화면에서 받은 조건과 전략으로 구별 배분 대수를 정한다.

        greedy와 integer_programming은 예상 검거율이 최대가 되는 배분이다.
        """
        AllocationInteractor().check_request(request)
        # 바꾼 값 없이 부르면 원본 자료 25개 구를 돌려준다.
        districts = self.apply_session([])
        allocations = STRATEGIES[request.strategy].allocate(districts, request)

        crimes = sum(district.crime_count for district in districts)
        arrests = sum(district.arrest_count for district in districts)
        added = sum(
            AllocationStrategy.added_arrests(district, allocations[district.district])
            for district in districts
        )
        return AllocationResult(
            year=request.year,
            strategy=request.strategy,
            allocations=allocations,
            current_arrest_rate=arrests / crimes,
            expected_arrest_rate=(arrests + added) / crimes,
        )

    def apply_session(self, session: list[SeoulEntity]) -> list[SeoulEntity]:
        """화면에서 바꾼 구별 값(세션)을 원본 자료에 덮어써 전체 구를 돌려준다.

        바꾸지 않은 구와 값은 _merge.csv 그대로다. 여러 사용자의 값이 섞이지
        않도록 세션을 서비스나 파일에 저장하지 않는다.
        """
        rows = {
            row["district"]: row
            for row in pd.read_csv(MERGE_FILE).to_dict("records")
        }
        for changed in session:
            if changed.district not in rows:
                raise ValueError(f"알 수 없는 자치구입니다: {changed.district}")
            rows[changed.district].update(
                changed.model_dump(exclude_none=True, exclude={"message"})
            )

        builder = AllocationBuilder()
        return [
            builder.district(row["district"])
            .cctv_count(row["cctv_count"])
            .crime_count(row["crime_count"])
            .arrest_count(row["arrest_count"])
            .population(row["population"])
            .build()
            for row in rows.values()
        ]
