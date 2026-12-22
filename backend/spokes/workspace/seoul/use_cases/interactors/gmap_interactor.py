from dataclasses import asdict
import os
from pathlib import Path

import httpx
import pandas as pd

from ...domain.entities.police_station_entity import PoliceStationEntity

GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"
POLICE_STATION_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "police_station.csv"

# 서울 경찰서 31곳의 관서명. crime.csv에는 관서명이 없어 여기에 둔다.
STATION_NAMES = [
    "중부", "종로", "남대문", "서대문", "혜화", "용산", "성북", "동대문",
    "마포", "영등포", "성동", "동작", "광진", "서부", "강북", "금천",
    "중랑", "강남", "관악", "강서", "강동", "종암", "구로", "서초",
    "양천", "송파", "노원", "방배", "은평", "도봉", "수서",
]

# 이름으로만 찾으면 버스 정류장(강북, 노원)이나 다른 위치(중랑)가 먼저 나와 주소를 정해 둔다.
STATION_ADDRESSES = {
    "강북": "서울특별시 강북구 오패산로 406",
    "노원": "서울특별시 노원구 노원로 283",
    "중랑": "서울특별시 중랑구 신내역로3길 40-10",
}


class GMapInteractor:

    def __init__(self):
        self.api_key = os.getenv("GOOGLE_MAPS_API_KEY", "").strip()

    def extract_police_station(self) -> list[PoliceStationEntity]:
        """서울 경찰서의 주소, 자치구, 위도, 경도를 구글 지도에서 찾는다."""
        if not self.api_key:
            raise ValueError("GOOGLE_MAPS_API_KEY 환경변수가 없습니다.")
        with httpx.Client(timeout=10.0) as client:
            return [
                self._find_station(
                    client, f"서울{name}경찰서", STATION_ADDRESSES.get(name)
                )
                for name in STATION_NAMES
            ]

    def save_police_station(self, path: Path = POLICE_STATION_FILE) -> Path:
        """경찰서 좌표를 새로 찾아 CSV로 저장한다. 이미 있는 파일은 새 결과로 바꾼다."""
        # 31곳을 모두 찾은 뒤에 저장하므로, 중간에 실패하면 기존 파일이 그대로 남는다.
        stations = self.extract_police_station()
        df = pd.DataFrame([asdict(station) for station in stations])
        # 엑셀에서 한글이 깨지지 않도록 BOM을 붙인다.
        df.to_csv(path, index=False, encoding="utf-8-sig")
        return path

    def _find_station(
        self, client: httpx.Client, name: str, known_address: str | None
    ) -> PoliceStationEntity:
        results = self._geocode(client, name)
        if known_address:
            # 이름 검색 결과에 그 주소가 없으면 주소로 다시 찾는다.
            results = [
                result for result in results
                if result["formatted_address"].endswith(known_address)
            ] or self._geocode(client, known_address)

        result = results[0]
        address = result["formatted_address"]
        location = result["geometry"]["location"]
        # 주소 글자로 찾으면 "강북경찰서입구"도 구로 읽히므로 자치구 항목만 본다.
        district = next(
            (part["long_name"] for part in result["address_components"]
             if "sublocality_level_1" in part["types"]),
            None,
        )
        if district is None:
            raise ValueError(f"{name}: 주소에서 자치구를 찾지 못했습니다. ({address})")
        return PoliceStationEntity(
            name=name,
            address=address,
            district=district,
            lat=location["lat"],
            lng=location["lng"],
        )

    def _geocode(self, client: httpx.Client, query: str) -> list[dict]:
        try:
            response = client.get(
                GEOCODE_URL,
                params={"address": query, "language": "ko", "region": "kr", "key": self.api_key},
            )
            data = response.json()
        except (httpx.RequestError, ValueError):
            # 원래 오류에는 API 키가 든 주소가 있을 수 있어 이어 붙이지 않는다.
            raise ValueError(f"{query}: 구글 지도에 연결할 수 없습니다.") from None

        if data.get("status") != "OK":
            reason = data.get("error_message") or data.get("status")
            raise ValueError(f"{query}: 좌표를 찾지 못했습니다. ({reason})")
        return data["results"]
