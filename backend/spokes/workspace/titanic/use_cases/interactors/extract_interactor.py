import csv
import logging
from pathlib import Path

import pandas as pd
from ...domain.entities.titanic_entity import TitanicEntity
from ..ports.extract_use_case import ExtractUseCase

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"

# train.csv 컬럼명 → (TitanicEntity 속성명, 측정 척도)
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

# 이름에서 타이틀을 못 찾거나 표에 없는 타이틀일 때 쓰는 값
UNKNOWN_TITLE = "Unknown"
UNKNOWN_TITLE_CODE = 0


class TitanicDataError(Exception):
    # 데이터 파일이 없거나 형식이 맞지 않을 때 컨트롤러에 알리는 예외
    pass


def _data_path(file_name: str) -> Path:
    path = DATA_DIR / file_name
    if not path.is_file():
        raise TitanicDataError(f"데이터 파일을 찾을 수 없습니다: {file_name}")
    return path


def read_csv(file_name: str) -> list[dict[str, str]]:
    # 한 행을 {컬럼명: 문자열} 딕셔너리로 읽는다. 빈 칸은 빈 문자열이다.
    # test.csv에는 Survived가 없으므로 여기서는 필수 컬럼으로 보지 않는다.
    try:
        with _data_path(file_name).open("r", encoding="utf-8", newline="") as file:
            reader = csv.DictReader(file)
            rows = list(reader)
            columns = reader.fieldnames or []
    except (UnicodeDecodeError, csv.Error) as error:
        raise TitanicDataError(f"데이터 파일을 읽을 수 없습니다: {file_name}") from error
    missing_columns = [
        name for name in FEATURE_SCALES if name != "Survived" and name not in columns
    ]
    if missing_columns:
        raise TitanicDataError(
            f"{file_name}에 필요한 컬럼이 없습니다: {', '.join(missing_columns)}"
        )
    return rows


def read_train() -> list[dict[str, str]]:
    rows = read_csv("train.csv")
    if rows and "Survived" not in rows[0]:
        raise TitanicDataError("train.csv에 필요한 컬럼이 없습니다: Survived")
    return rows


class ExtractInteractor(ExtractUseCase):

    def __init__(self):
        pass

    def _read_csv(self, file_name: str, required_columns) -> pd.DataFrame:
        try:
            df = pd.read_csv(_data_path(file_name))
        except pd.errors.EmptyDataError as error:
            raise TitanicDataError(f"데이터 파일이 비어 있습니다: {file_name}") from error
        except (pd.errors.ParserError, UnicodeDecodeError) as error:
            raise TitanicDataError(f"데이터 파일을 읽을 수 없습니다: {file_name}") from error
        missing_columns = [name for name in required_columns if name not in df.columns]
        if missing_columns:
            raise TitanicDataError(
                f"{file_name}에 필요한 컬럼이 없습니다: {', '.join(missing_columns)}"
            )
        return df

    def extract_train_data(self) -> dict[str, int | float]:
        # 반환 키는 프론트 DATA_SUMMARY의 key와 반드시 일치해야 한다.
        rows = read_train()
        test_count = len(read_csv("test.csv"))

        count = len(rows)
        survivor_count = sum(1 for row in rows if row.get("Survived") == "1")
        summary = {
            "count": count,
            "test_count": test_count,
            "survivor_count": survivor_count,
            "survival_rate": round(survivor_count * 100 / count, 2) if count else 0.0,
        }
        logger.info("Titanic data summary: %s", summary)
        return summary

    def extract_train_passengers(self) -> dict[str, list[dict]]:
        # train.csv 원본을 TitanicEntity 속성명으로 바꿔 돌려준다. 빈 칸은 None이다.
        train_df = self._read_csv("train.csv", FEATURE_SCALES.keys())
        keys = {column_name: key for column_name, (key, _) in FEATURE_SCALES.items()}
        train_df = train_df[list(keys)].rename(columns=keys).astype(object)
        return {
            "columns": [
                {"key": key, "column_name": column_name} for column_name, key in keys.items()
            ],
            "rows": train_df.where(train_df.notna(), None).to_dict("records"),
        }

    def extract_feature_profiles(self) -> list[dict[str, str | int | float | None]]:
        # 반환 키는 프론트 FeatureProfile 타입과 반드시 일치해야 한다.
        train_df = self._read_csv("train.csv", FEATURE_SCALES.keys())
        row_count = len(train_df)
        feature_profiles = []
        for column_name, (feature, scale) in FEATURE_SCALES.items():
            column = train_df[column_name]
            missing_count = int(column.isna().sum())
            outlier_count = None
            # 이상치는 연속형(등간·비율) 피처에만 IQR 1.5배 규칙으로 센다.
            # 숫자가 아닌 값이 섞여 있거나 값이 모두 비어 있으면 세지 않는다.
            if scale in ("interval", "ratio"):
                numeric = pd.to_numeric(column, errors="coerce").dropna()
                if not numeric.empty:
                    q1, q3 = numeric.quantile(0.25), numeric.quantile(0.75)
                    iqr = q3 - q1
                    outlier_count = int(((numeric < q1 - 1.5 * iqr) | (numeric > q3 + 1.5 * iqr)).sum())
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

    def _encode_title(self, passenger: TitanicEntity) -> tuple[str, int]:
        # 타이틀을 못 찾거나 모르는 타이틀이면 행을 버리지 않고 코드 0으로 묶는다.
        title = passenger.extract_title() or UNKNOWN_TITLE
        title_code = passenger.encode_title()
        if title_code == UNKNOWN_TITLE_CODE:
            logger.warning("알 수 없는 타이틀입니다: %s (이름: %s)", title, passenger.name)
        return title, title_code

    def extract_sub_features(self) -> dict[str, list[dict[str, str | int | float | None]]]:
        # 반환 키는 프론트 SubFeaturesResponse 타입과 반드시 일치해야 한다.
        # 구간 경계는 TitanicEntity의 encode_* 메소드를 그대로 따른다.
        train_df = self._read_csv("train.csv", FEATURE_SCALES.keys())
        # 숫자로 바꿀 수 없는 나이·운임은 빈 값(NaN)으로 보고 encode_*의 빈 값 규칙을 따른다.
        train_df["Age"] = pd.to_numeric(train_df["Age"], errors="coerce")
        train_df["Fare"] = pd.to_numeric(train_df["Fare"], errors="coerce")
        # 생존 여부가 비어 있거나 0·1이 아닌 행은 생존율 계산에서 뺀다.
        survived = pd.to_numeric(train_df["Survived"], errors="coerce")
        invalid_count = int((~survived.isin([0, 1])).sum())
        if invalid_count:
            logger.warning("Survived 값이 0·1이 아닌 %d행을 제외합니다.", invalid_count)
        valid = survived.isin([0, 1])
        train_df = train_df[valid].assign(Survived=survived[valid].astype(int))

        rows = []
        for record in train_df.to_dict("records"):
            try:
                passenger = TitanicEntity.from_row(record)
            except (ValueError, TypeError) as error:
                raise TitanicDataError(
                    f"train.csv에 잘못된 승객 데이터가 있습니다: PassengerId {record['PassengerId']}"
                ) from error
            title, title_code = self._encode_title(passenger)
            rows.append({
                "title": title,
                "title_code": title_code,
                "age_band": passenger.encode_age(),
                "fare_band": passenger.encode_fare(),
                "age": passenger.age,
                "fare": passenger.fare,
                "survived": passenger.survived,
            })
        if not rows:
            return {"titles": [], "age_bands": [], "fare_bands": []}
        sub_df = pd.DataFrame(rows)

        def summarize(group_df: pd.DataFrame) -> dict[str, int | float]:
            passenger_count = len(group_df)
            survivor_count = int(group_df["survived"].sum())
            return {
                "passenger_count": passenger_count,
                "survivor_count": survivor_count,
                "survival_rate": round(survivor_count * 100 / passenger_count, 1) if passenger_count else 0.0,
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
    ExtractInteractor().extract_train_data()
