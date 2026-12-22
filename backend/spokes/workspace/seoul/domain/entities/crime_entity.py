from dataclasses import dataclass
from pathlib import Path

import pandas as pd

CRIME_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "crime.csv"

# 한글 열 이름 바로 아래에 영문 열 이름(yr, signgu, …)이 한 줄 더 있다.
ENGLISH_HEADER_ROW = 1
YEAR_COLUMN = "기준년"
DISTRICT_COLUMN = "시군구"
CRIME_COLUMN = "범죄별"
OCCURRENCE_COLUMN = "발생(건)"
ARREST_COLUMN = "검거(건)"

YEAR = 2021
CRIME_TYPES = ["살인", "강도", "강간·강제추행", "절도", "폭력"]


@dataclass
class CrimeEntity:
    """자치구 한 곳의 2021년 5대 범죄 발생·검거 건수 합계."""

    district: str
    crime_count: int
    arrest_count: int

    @classmethod
    def load(cls, path: Path = CRIME_FILE) -> list["CrimeEntity"]:
        """CSV에서 2021년 5대 범죄 발생·검거 건수를 자치구별로 더해 구 이름순으로 읽는다."""
        df = pd.read_csv(
            path,
            skiprows=[ENGLISH_HEADER_ROW],
            usecols=[
                YEAR_COLUMN,
                DISTRICT_COLUMN,
                CRIME_COLUMN,
                OCCURRENCE_COLUMN,
                ARREST_COLUMN,
            ],
            encoding="utf-8-sig",
        )
        df = df[(df[YEAR_COLUMN] == YEAR) & df[CRIME_COLUMN].isin(CRIME_TYPES)]
        counts = df.groupby(DISTRICT_COLUMN)[[OCCURRENCE_COLUMN, ARREST_COLUMN]].sum()
        return [
            cls(district=district, crime_count=int(crimes), arrest_count=int(arrests))
            for district, crimes, arrests in counts.itertuples(name=None)
        ]
