import csv
import logging
from pathlib import Path

import pandas as pd
from titanic.model.passenger import Passenger

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# train.csv 컬럼명 → (Passenger 속성명, 측정 척도)
FEATURE_SCALES = {
    "PassengerId": ("passenger_id", "nominal"),
    "Survived": ("survived", "nominal"),
    "Pclass": ("pclass", "ordinal"),
    "Name": ("name", "nominal"),
    "Gender": ("gender", "nominal"),
    "Age": ("age", "ratio"),
    "SibSp": ("sib_sp", "ratio"),
    "Parch": ("parch", "ratio"),
    "Ticket": ("ticket", "nominal"),
    "Fare": ("fare", "ratio"),
    "Cabin": ("cabin", "nominal"),
    "Embarked": ("embarked", "nominal"),
}


class TitanicService():

    def __init__(self):
        pass

    def extract_train_data(self) -> dict[str, int | float]:
        # 반환 키는 프론트 DATA_SUMMARY의 key와 반드시 일치해야 한다.
        with (DATA_DIR / "train.csv").open("r", encoding="utf-8", newline="") as file:
            rows = list(csv.DictReader(file))
        with (DATA_DIR / "test.csv").open("r", encoding="utf-8", newline="") as file:
            test_count = sum(1 for _ in csv.DictReader(file))

        count = len(rows)
        survivor_count = sum(1 for row in rows if row.get("Survived") == "1")
        summary = {
            "count": count,
            "test_count": test_count,
            "survivor_count": survivor_count,
            "survival_rate": round(survivor_count * 100 / count, 1) if count else 0.0,
        }
        logger.info("Titanic data summary: %s", summary)
        return summary

    def extract_feature_profiles(self) -> list[dict[str, str | int | float | None]]:
        # 반환 키는 프론트 FeatureProfile 타입과 반드시 일치해야 한다.
        train_df = pd.read_csv(DATA_DIR / "train.csv")
        row_count = len(train_df)
        feature_profiles = []
        for column_name, (feature, scale) in FEATURE_SCALES.items():
            column = train_df[column_name]
            missing_count = int(column.isna().sum())
            outlier_count = None
            # 이상치는 연속형(등간·비율) 피처에만 IQR 1.5배 규칙으로 센다.
            if scale in ("interval", "ratio"):
                q1, q3 = column.quantile(0.25), column.quantile(0.75)
                iqr = q3 - q1
                outlier_count = int(((column < q1 - 1.5 * iqr) | (column > q3 + 1.5 * iqr)).sum())
            feature_profiles.append({
                "feature": feature,
                "column_name": column_name,
                "data_type": str(column.dtype),
                "scale": scale,
                "missing_count": missing_count,
                "missing_rate": round(missing_count * 100 / row_count, 1) if row_count else 0.0,
                "outlier_count": outlier_count,
            })
        return feature_profiles

    def extract_sub_features(self) -> dict[str, list[dict[str, str | int | float | None]]]:
        # 반환 키는 프론트 SubFeaturesResponse 타입과 반드시 일치해야 한다.
        # 구간 경계는 Passenger의 encode_* 메소드를 그대로 따른다.
        train_df = pd.read_csv(DATA_DIR / "train.csv")
        rows = []
        for record in train_df.to_dict("records"):
            passenger = Passenger()
            passenger.name = record["Name"]
            passenger.age = record["Age"]
            passenger.fare = record["Fare"]
            rows.append({
                "title": passenger.extract_title(),
                "title_code": passenger.encode_title(),
                "age_band": passenger.encode_age(),
                "fare_band": passenger.encode_fare(),
                "age": record["Age"],
                "fare": record["Fare"],
                "survived": record["Survived"],
            })
        sub_df = pd.DataFrame(rows)

        def summarize(group_df: pd.DataFrame) -> dict[str, int | float]:
            passenger_count = len(group_df)
            survivor_count = int(group_df["survived"].sum())
            return {
                "passenger_count": passenger_count,
                "survivor_count": survivor_count,
                "survival_rate": round(survivor_count * 100 / passenger_count, 1),
            }

        def value_range(values: pd.Series) -> dict[str, float | None]:
            # 구간에 실제로 들어 있는 값의 최솟값·최댓값. 값이 모두 비어 있으면 None.
            values = values.dropna()
            if values.empty:
                return {"min_value": None, "max_value": None}
            return {"min_value": float(values.min()), "max_value": float(values.max())}

        titles = [
            {"title": title, "title_code": int(group_df["title_code"].iloc[0]), **summarize(group_df)}
            for title, group_df in sub_df.groupby("title")
        ]
        titles.sort(key=lambda item: (item["title_code"], -item["passenger_count"]))

        age_bands = [
            {"age_band": int(band), **value_range(group_df["age"]), **summarize(group_df)}
            for band, group_df in sub_df.groupby("age_band")
        ]
        fare_bands = [
            {"fare_band": int(band), **value_range(group_df["fare"]), **summarize(group_df)}
            for band, group_df in sub_df.groupby("fare_band")
        ]
        # 운임밴드는 하(3) → 중(2) → 상(1) 순서로 보여 준다.
        fare_bands.sort(key=lambda item: -item["fare_band"])
        return {"titles": titles, "age_bands": age_bands, "fare_bands": fare_bands}


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    TitanicService().extract_train_data()
