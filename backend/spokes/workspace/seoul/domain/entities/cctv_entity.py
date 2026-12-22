from dataclasses import dataclass
from pathlib import Path

import pandas as pd

CCTV_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "cctv.xlsx"

# 엑셀 위쪽의 제목과 단위 2줄을 건너뛰면 열 이름이 나온다.
HEADER_ROW = 2
DISTRICT_COLUMN = "구분"
COUNT_COLUMN = "2025년"
TOTAL_LABEL = "계"


@dataclass
class CctvEntity:
    """자치구 한 곳의 2025년 CCTV 개수."""

    district: str
    cctv_count: int

    @classmethod
    def load(cls, path: Path = CCTV_FILE) -> list["CctvEntity"]:
        """엑셀에서 합계를 뺀 자치구별 2025년 CCTV 개수를 파일 순서대로 읽는다."""
        df = pd.read_excel(
            path, header=HEADER_ROW, usecols=[DISTRICT_COLUMN, COUNT_COLUMN]
        )
        # 표 아래 설명 줄은 구분이 비어 있어 함께 빠진다.
        df = df.dropna(subset=[DISTRICT_COLUMN])
        df[DISTRICT_COLUMN] = df[DISTRICT_COLUMN].str.strip()
        df = df[df[DISTRICT_COLUMN] != TOTAL_LABEL]
        return [
            cls(district=district, cctv_count=int(count))
            for district, count in zip(df[DISTRICT_COLUMN], df[COUNT_COLUMN])
        ]
