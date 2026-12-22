from typing import Self

from ..entities.seoul_entity import SeoulEntity


class AllocationBuilder:
    """배분에 쓸 자치구 자료를 하나씩 받아 SeoulEntity로 완성한다."""

    REQUIRED = ("district", "cctv_count", "crime_count", "arrest_count", "population")

    def __init__(self):
        self._values: dict[str, str | int] = {}

    def district(self, district: str) -> Self:
        self._values["district"] = district
        return self

    def cctv_count(self, cctv_count: int) -> Self:
        self._values["cctv_count"] = cctv_count
        return self

    def crime_count(self, crime_count: int) -> Self:
        self._values["crime_count"] = crime_count
        return self

    def arrest_count(self, arrest_count: int) -> Self:
        self._values["arrest_count"] = arrest_count
        return self

    def population(self, population: int) -> Self:
        self._values["population"] = population
        return self

    def build(self) -> SeoulEntity:
        """빠진 값이 없으면 SeoulEntity을 만들고, 다음 구를 위해 값을 비운다."""
        missing = [name for name in self.REQUIRED if name not in self._values]
        if missing:
            raise ValueError(f"자치구 자료에 빠진 값이 있습니다: {', '.join(missing)}")
        model = SeoulEntity(**self._values)
        self._values = {}
        return model
