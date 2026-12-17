from pathlib import Path

from ..model.seoul_model import SeoulModel

# map_service가 미리 만들어 둔 지도. 서버에는 folium이 없어도 된다.
MAP_FILE = (
    Path(__file__).resolve().parent.parent / "data" / "derived_data" / "seoul_map.html"
)


class SeoulService:
    def get_seoul(self) -> SeoulModel:
        return SeoulModel(message="Seoul page")

    def get_map_file(self) -> Path:
        if not MAP_FILE.is_file():
            raise FileNotFoundError("서울 지도 파일이 없습니다.")
        return MAP_FILE
