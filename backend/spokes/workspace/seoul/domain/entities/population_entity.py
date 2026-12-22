from dataclasses import dataclass
from pathlib import Path

import pandas as pd

POPULATION_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "population.csv"

# 한글 열 이름 바로 아래에 영문 열 이름(stats_yr, sigungu_nm, …)이 한 줄 더 있다.
ENGLISH_HEADER_ROW = 1
YEAR_COLUMN = "통계연도"
DISTRICT_COLUMN = "구명"
COUNT_COLUMN = "인구수"

YEAR = 2025
TOTAL_LABEL = "계"


@dataclass
class PopulationEntity:
    """자치구 한 곳의 2025년 인구수."""

    district: str
    population: int

    @classmethod
    def load(cls, path: Path = POPULATION_FILE) -> list["PopulationEntity"]:
        """CSV에서 합계를 뺀 자치구별 2025년 인구수를 파일 순서대로 읽는다."""
        df = pd.read_csv(
            path,
            skiprows=[ENGLISH_HEADER_ROW],
            usecols=[YEAR_COLUMN, DISTRICT_COLUMN, COUNT_COLUMN],
            encoding="utf-8-sig",
        )
        df = df[(df[YEAR_COLUMN] == YEAR) & (df[DISTRICT_COLUMN] != TOTAL_LABEL)]
        return [
            cls(district=district, population=int(count))
            for district, count in zip(df[DISTRICT_COLUMN], df[COUNT_COLUMN])
        ]
