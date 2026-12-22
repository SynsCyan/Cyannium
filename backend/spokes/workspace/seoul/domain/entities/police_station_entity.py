from dataclasses import dataclass


@dataclass
class PoliceStationEntity:
    """경찰서 한 곳의 주소와 좌표."""

    name: str
    address: str
    district: str
    lat: float
    lng: float
