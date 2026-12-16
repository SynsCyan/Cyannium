from typing import Literal

from pydantic import BaseModel, Field


class TitanicModel():

    def __init__(self):
        pass


class FeatureProfile(BaseModel):
    feature: str
    column_name: str
    data_type: str
    scale: str
    missing_count: int
    missing_rate: float
    outlier_count: int | None


class FeatureProfilesResponse(BaseModel):
    features: list[FeatureProfile]


class TitleGroup(BaseModel):
    title: str
    title_code: int
    passenger_count: int
    survivor_count: int
    survival_rate: float


class AgeBandGroup(BaseModel):
    age_band: int
    min_value: float | None
    max_value: float | None
    passenger_count: int
    survivor_count: int
    survival_rate: float


class FareBandGroup(BaseModel):
    fare_band: int
    min_value: float | None
    max_value: float | None
    passenger_count: int
    survivor_count: int
    survival_rate: float


class SubFeaturesResponse(BaseModel):
    titles: list[TitleGroup]
    age_bands: list[AgeBandGroup]
    fare_bands: list[FareBandGroup]


class CsvProfileResponse(BaseModel):
    file_name: str
    row_count: int
    # 엑셀에서 표가 아니라 제외한 제목·설명 줄 수
    skipped_row_count: int
    # 파일에 있는 합계 행 수. 합계 행을 제외하고 분석해도 바뀌지 않는다.
    total_row_count: int
    column_count: int
    features: list[FeatureProfile]
    # 앞부분 원본 값. 열 순서는 features와 같고 빈 칸은 None이다.
    preview_rows: list[list[str | None]]


# GET /titanic/train 응답. 빈 칸은 None이다.
class TrainColumn(BaseModel):
    key: str
    column_name: str


class TrainPassenger(BaseModel):
    passenger_id: int
    survived: int | None
    pclass: int | None
    name: str | None
    gender: str | None
    age: float | None
    sib_sp: int | None
    parch: int | None
    ticket: str | None
    fare: float | None
    cabin: str | None
    embarked: str | None


class TrainPassengersResponse(BaseModel):
    columns: list[TrainColumn]
    rows: list[TrainPassenger]


# GET /predict 입력값
class PredictRequest(BaseModel):
    gender: Literal["male", "female"]
    age: float = Field(ge=0, le=120)
    pclass: int = Field(ge=1, le=3)


# GET /predict 응답. survival_probability는 퍼센트(0~100)이다.
class PredictResponse(BaseModel):
    survived: bool
    survival_probability: float


class StrategyScore(BaseModel):
    strategy: str
    accuracy: float


class LearningResponse(BaseModel):
    scores: list[StrategyScore]


class SubmissionRow(BaseModel):
    PassengerId: int
    Survived: int


class SubmissionResponse(BaseModel):
    strategy: str
    rows: list[SubmissionRow]
