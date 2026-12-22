import json
from pathlib import Path

import folium
import pandas as pd
from branca.element import Element, MacroElement, Template
from folium.elements import JSCSSMixin

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
DERIVED_DIR = DATA_DIR / "derived_data"
GEO_FILE = DATA_DIR / "geo_data" / "seoul.json"
POLICE_STATION_FILE = DATA_DIR / "police_station.csv"
MERGE_FILE = DERIVED_DIR / "_merge.csv"
MAP_FILE = DERIVED_DIR / "seoul_map.html"

SOURCE_FILES = ["_cctv.csv", "_crime.csv", "_population.csv"]

# 지도를 열었을 때 보이는 범위(위도·경도)
SOUTH, NORTH = 37.42, 37.72
WEST, EAST = 126.74, 127.21

# 배경 지도 데이터. 무료이고 API 키가 필요 없다.
BASE_MAP_URL = "https://tiles.openfreemap.org/planet"
BASE_MAP_ATTRIBUTION = (
    '<a href="https://openfreemap.org">OpenFreeMap</a> '
    '<a href="https://www.openmaptiles.org/">&copy; OpenMapTiles</a> '
    'Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
)
RIVER_COLOR = "#b9dcf5"
BORDER_COLOR = "#d4d4d4"

# 낮은 등급부터 높은 등급 순서. 높을수록 채도가 높다.
# 마지막 색은 1위 구만 쓰고, 나머지 구는 순위에 따라 앞의 5개 색으로 나눈다.
GRADE_COLORS = ["#ebe3e2", "#f2c4be", "#f09a91", "#e96a60", "#dc3229", "#a80000"]
POLICE_COLOR = "#1d4ed8"
POLICE_PANE = "police"

# 첫 번째 항목이 지도를 열었을 때 보이는 항목이다.
LAYERS = {
    "crime_count": "5대 범죄 발생 (2021년, 건)",
    "arrest_count": "5대 범죄 검거 (2021년, 건)",
    "cctv_count": "CCTV (2025년, 대)",
    "population": "인구 (2025년, 명)",
}


RIVER_LAYER = {
    "id": "river",
    "type": "fill",
    "source": "base",
    "source-layer": "water",
    "paint": {"fill-color": RIVER_COLOR},
}
# 행정 단계 6까지가 시·군·구 경계다. 바다 위의 경계선은 뺀다.
BORDER_LAYER = {
    "id": "border",
    "type": "line",
    "source": "base",
    "source-layer": "boundary",
    "filter": ["all", ["<=", "admin_level", 6], ["!=", "maritime", 1]],
    "paint": {"line-color": BORDER_COLOR, "line-width": 1},
}


class SimpleBaseMap(JSCSSMixin, MacroElement):
    """흰 바탕에 강과 시·군·구 경계만 그리는 배경 지도."""

    default_js = [
        (
            "maplibre",
            "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.js",
        ),
        (
            "maplibre_leaflet",
            "https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js",
        ),
    ]
    default_css = [
        (
            "maplibre_css",
            "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.css",
        ),
    ]

    _template = Template(
        """
        {% macro script(this, kwargs) %}
        L.maplibreGL({{ this.options }}).addTo({{ this._parent.get_name() }});
        {% endmacro %}
        """
    )

    def __init__(self):
        super().__init__()
        self._name = "SimpleBaseMap"
        style = {
            "version": 8,
            "sources": {"base": {"type": "vector", "url": BASE_MAP_URL}},
            "layers": [RIVER_LAYER, BORDER_LAYER],
        }
        self.options = json.dumps(
            {"style": style, "attribution": BASE_MAP_ATTRIBUTION}
        )


class LayerLegend(MacroElement):
    """지금 고른 항목의 범례만 보여 준다."""

    _template = Template(
        """
        {% macro script(this, kwargs) %}
        (function () {
            const legends = {{ this.legends }};
            const control = L.control({position: "topright"});
            const box = L.DomUtil.create("div");
            box.style.cssText = "font:13px/1.4 sans-serif;color:#333;background:#fff;padding:10px;border-radius:5px;box-shadow:0 1px 5px rgba(0,0,0,.4)";
            const show = (name) => { box.innerHTML = legends[name]; };
            control.onAdd = () => box;
            control.addTo({{ this._parent.get_name() }});
            show(Object.keys(legends)[0]);
            {{ this._parent.get_name() }}.on("baselayerchange", (e) => show(e.name));
        })();
        {% endmacro %}
        """
    )

    def __init__(self, legends: dict[str, str]):
        super().__init__()
        self._name = "LayerLegend"
        self.legends = json.dumps(legends, ensure_ascii=False)


class MapInteractor:
    def save_merge(self) -> Path:
        """구별 CCTV·범죄·인구 CSV를 구 이름으로 합쳐 저장한다."""
        merged, *others = [pd.read_csv(DERIVED_DIR / name) for name in SOURCE_FILES]
        for other in others:
            merged = merged.merge(other, on="district", validate="1:1")
        merged.to_csv(MERGE_FILE, index=False, encoding="utf-8-sig")
        return MERGE_FILE

    def save_map(self) -> Path:
        """배경 지도 위에 구별 값과 경찰서 위치를 그려 HTML로 저장한다."""
        df = pd.read_csv(MERGE_FILE).set_index("district")
        geo = json.loads(GEO_FILE.read_text(encoding="utf-8-sig"))

        names = {feature["properties"]["name"] for feature in geo["features"]}
        if names != set(df.index):
            raise ValueError(f"지도와 데이터의 구가 다릅니다: {names ^ set(df.index)}")

        for feature in geo["features"]:
            row = df.loc[feature["properties"]["name"]]
            for column in LAYERS:
                feature["properties"][column] = f"{int(row[column]):,}"

        seoul_map = folium.Map(tiles=None, zoom_snap=0)
        seoul_map.get_root().header.add_child(
            Element("<style>.leaflet-container{background:#fff !important}</style>")
        )
        SimpleBaseMap().add_to(seoul_map)

        legends = {}
        for index, (column, label) in enumerate(LAYERS.items()):
            values = df[column]
            grades = self._grades(values)
            legends[label] = self._legend(label, values, grades)
            group = folium.FeatureGroup(name=label, overlay=False, show=index == 0)
            folium.GeoJson(
                geo,
                style_function=lambda feature, grades=grades: {
                    "fillColor": GRADE_COLORS[grades[feature["properties"]["name"]]],
                    "fillOpacity": 1,
                    "color": "#d9a09a",
                    "weight": 0.6,
                },
                highlight_function=lambda _: {"color": "#333333", "weight": 2.5},
                tooltip=folium.GeoJsonTooltip(
                    fields=["name", *LAYERS],
                    aliases=["자치구", *LAYERS.values()],
                ),
            ).add_to(group)
            group.add_to(seoul_map)

        self._add_police_stations(seoul_map)
        folium.LayerControl(collapsed=False).add_to(seoul_map)
        LayerLegend(legends).add_to(seoul_map)
        seoul_map.fit_bounds(
            [[SOUTH, WEST], [NORTH, EAST]],
            padding_top_left=(100, 20),
            padding_bottom_right=(240, 60),
        )
        seoul_map.save(str(MAP_FILE))
        return MAP_FILE

    def _add_police_stations(self, seoul_map: folium.Map) -> None:
        """경찰서 위치마다 점을 찍는다."""
        stations = pd.read_csv(POLICE_STATION_FILE)
        # 항목을 바꿔 구가 다시 그려져도 점이 가려지지 않도록 위쪽 층에 둔다.
        folium.map.CustomPane(POLICE_PANE, z_index=450).add_to(seoul_map)
        group = folium.FeatureGroup(name=f"경찰서 ({len(stations)}곳)")
        for station in stations.itertuples():
            folium.CircleMarker(
                [station.lat, station.lng],
                radius=6,
                color="#fff",
                weight=2,
                fill_color=POLICE_COLOR,
                fill_opacity=1,
                pane=POLICE_PANE,
                tooltip=f"<b>{station.name}</b><br>{station.address}",
            ).add_to(group)
        group.add_to(seoul_map)

    def _grades(self, values: pd.Series) -> pd.Series:
        """1위 구는 단독 등급, 나머지 구는 순위에 따라 비슷한 개수로 나눈 등급."""
        top = len(GRADE_COLORS) - 1
        grades = pd.Series(top, index=values.index)
        others = values.drop(values.idxmax())
        grades[others.index] = pd.qcut(others, top, labels=False)
        return grades

    def _legend(self, label: str, values: pd.Series, grades: pd.Series) -> str:
        ranks = values.rank(ascending=False, method="min").astype(int)
        rows = ""
        for grade in reversed(range(len(GRADE_COLORS))):
            members = values[grades == grade]
            if len(members) == 1:
                text = f"{ranks[members.index[0]]}위 {members.index[0]} ({members.iloc[0]:,})"
            else:
                first, last = ranks[members.index].min(), ranks[members.index].max()
                text = f"{first}~{last}위 ({members.min():,}~{members.max():,})"
            rows += (
                '<div style="display:flex;align-items:center;gap:8px;margin-top:4px">'
                f'<span style="width:22px;height:16px;background:{GRADE_COLORS[grade]}">'
                f"</span>{text}</div>"
            )
        return f"<div>{label}</div>{rows}"
