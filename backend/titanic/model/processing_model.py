from pydantic import BaseModel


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
    column_count: int
    features: list[FeatureProfile]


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
