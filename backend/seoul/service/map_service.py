import json
from pathlib import Path

import folium
import pandas as pd
from branca.colormap import LinearColormap
from branca.element import Element, MacroElement, Template

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DERIVED_DIR = DATA_DIR / "derived_data"
GEO_FILE = DATA_DIR / "geo_data" / "seoul.json"
MERGE_FILE = DERIVED_DIR / "_merge.csv"
MAP_FILE = DERIVED_DIR / "seoul_map.html"

SOURCE_FILES = ["_cctv.csv", "_crime.csv", "_population.csv"]

# 회색 격자판의 범위와 눈금(위도·경도)
SOUTH, NORTH = 37.42, 37.72
WEST, EAST = 126.74, 127.21
LAT_TICKS = [37.5, 37.6, 37.7]
LNG_TICKS = [126.8, 126.9, 127.0, 127.1, 127.2]
LAT_MINOR_TICKS = [37.45, 37.55, 37.65]
LNG_MINOR_TICKS = [126.75, 126.85, 126.95, 127.05, 127.15]

# 값이 낮으면 어두운 붉은색, 높으면 밝은 붉은색
LOW_COLOR = "#2d0a0a"
HIGH_COLOR = "#ff5c4d"

# 첫 번째 항목이 지도를 열었을 때 보이는 항목이다.
LAYERS = {
    "crime_count": "5대 범죄 발생 (2021년, 건)",
    "arrest_count": "5대 범죄 검거 (2021년, 건)",
    "cctv_count": "CCTV (2025년, 대)",
    "population": "인구 (2025년, 명)",
}


class LayerLegend(MacroElement):
    """지금 고른 항목의 범례만 보여 준다."""

    _template = Template(
        """
        {% macro script(this, kwargs) %}
        (function () {
            const legends = {{ this.legends }};
            const control = L.control({position: "topright"});
            const box = L.DomUtil.create("div");
            box.style.cssText = "font:13px/1.4 sans-serif;color:#333;margin-top:60px";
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


class MapService:
    def save_merge(self) -> Path:
        """구별 CCTV·범죄·인구 CSV를 구 이름으로 합쳐 저장한다."""
        merged, *others = [pd.read_csv(DERIVED_DIR / name) for name in SOURCE_FILES]
        for other in others:
            merged = merged.merge(other, on="district", validate="1:1")
        merged.to_csv(MERGE_FILE, index=False, encoding="utf-8-sig")
        return MERGE_FILE

    def save_map(self) -> Path:
        """구별 값을 붉은색 단계로 칠한 지도를 HTML로 저장한다."""
        df = pd.read_csv(MERGE_FILE).set_index("district")
        geo = json.loads(GEO_FILE.read_text(encoding="utf-8-sig"))

        names = {feature["properties"]["name"] for feature in geo["features"]}
        if names != set(df.index):
            raise ValueError(f"지도와 데이터의 구가 다릅니다: {names ^ set(df.index)}")

        for feature in geo["features"]:
            row = df.loc[feature["properties"]["name"]]
            for column in LAYERS:
                feature["properties"][column] = f"{int(row[column]):,}"

        # 배경 지도 대신 회색 격자판을 깐다.
        seoul_map = folium.Map(tiles=None, zoom_snap=0)
        seoul_map.get_root().header.add_child(
            Element("<style>.leaflet-container{background:#fff !important}</style>")
        )
        self._add_grid(seoul_map)

        legends = {}
        for index, (column, label) in enumerate(LAYERS.items()):
            values = df[column]
            colors = LinearColormap(
                [LOW_COLOR, HIGH_COLOR], vmin=values.min(), vmax=values.max()
            )
            legends[label] = self._legend(label, values)
            group = folium.FeatureGroup(name=label, overlay=False, show=index == 0)
            folium.GeoJson(
                geo,
                style_function=lambda feature, values=values, colors=colors: {
                    "fillColor": colors(values[feature["properties"]["name"]]),
                    "fillOpacity": 1,
                    "color": "#d9a09a",
                    "weight": 0.6,
                },
                highlight_function=lambda _: {"color": "#ffffff", "weight": 2.5},
                tooltip=folium.GeoJsonTooltip(
                    fields=["name", *LAYERS],
                    aliases=["자치구", *LAYERS.values()],
                ),
            ).add_to(group)
            group.add_to(seoul_map)

        folium.LayerControl(collapsed=False).add_to(seoul_map)
        LayerLegend(legends).add_to(seoul_map)
        seoul_map.fit_bounds(
            [[SOUTH, WEST], [NORTH, EAST]],
            padding_top_left=(100, 20),
            padding_bottom_right=(240, 60),
        )
        seoul_map.save(str(MAP_FILE))
        return MAP_FILE

    def _add_grid(self, seoul_map: folium.Map) -> None:
        """회색 판, 흰 격자선, 위도·경도 눈금을 그린다."""
        folium.Rectangle(
            [[SOUTH, WEST], [NORTH, EAST]],
            stroke=False,
            fill=True,
            fill_color="#e6e6e6",
            fill_opacity=1,
            interactive=False,
        ).add_to(seoul_map)

        for ticks, weight in ((LAT_MINOR_TICKS, 0.7), (LAT_TICKS, 1.4)):
            for lat in ticks:
                self._line([[lat, WEST], [lat, EAST]], weight).add_to(seoul_map)
        for ticks, weight in ((LNG_MINOR_TICKS, 0.7), (LNG_TICKS, 1.4)):
            for lng in ticks:
                self._line([[SOUTH, lng], [NORTH, lng]], weight).add_to(seoul_map)

        for lat in LAT_TICKS:
            self._text([lat, WEST], f"{lat:.1f}", (38, 8)).add_to(seoul_map)
        for lng in LNG_TICKS:
            self._text([SOUTH, lng], f"{lng:.1f}", (20, -6)).add_to(seoul_map)

        middle_lat, middle_lng = (SOUTH + NORTH) / 2, (WEST + EAST) / 2
        self._text([SOUTH, middle_lng], "경도", (20, -26)).add_to(seoul_map)
        self._text([middle_lat, WEST], "위도", (74, 8), rotate=True).add_to(seoul_map)

    def _line(self, points: list[list[float]], weight: float) -> folium.PolyLine:
        return folium.PolyLine(points, color="#fff", weight=weight, interactive=False)

    def _text(
        self,
        location: list[float],
        text: str,
        anchor: tuple[int, int],
        rotate: bool = False,
    ) -> folium.Marker:
        transform = "transform:rotate(-90deg);" if rotate else ""
        return folium.Marker(
            location,
            interactive=False,
            icon=folium.DivIcon(
                icon_size=(40, 16),
                icon_anchor=anchor,
                html=(
                    f'<div style="{transform}text-align:center;'
                    f'font:12px/16px sans-serif;color:#555">{text}</div>'
                ),
            ),
        )

    def _legend(self, label: str, values: pd.Series) -> str:
        return (
            f'<div style="margin-bottom:8px">{label}</div>'
            '<div style="display:flex;gap:8px;height:130px">'
            f'<div style="width:22px;background:linear-gradient({HIGH_COLOR},{LOW_COLOR})">'
            "</div>"
            '<div style="display:flex;flex-direction:column;justify-content:space-between">'
            f"<span>높음 ({values.max():,})</span><span>낮음 ({values.min():,})</span>"
            "</div></div>"
        )
