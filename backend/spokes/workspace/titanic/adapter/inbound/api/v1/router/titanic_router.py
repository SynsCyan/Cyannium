from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from ..schema.titanic_schema import (
    FeatureProfilesResponse,
    LearningResponse,
    PredictRequest,
    PredictResponse,
    SubFeaturesResponse,
    SubmissionResponse,
    TrainPassengersResponse,
)
from ......use_cases.dtos.predict_dto import PredictDto
from ......use_cases.interactors.extract_interactor import ExtractInteractor, TitanicDataError
from ......use_cases.interactors.predict_interactor import PredictInteractor
from ......use_cases.interactors.titanic_interactor import TitanicInteractor

router = APIRouter()
extract_service = ExtractInteractor()
predict_service = PredictInteractor()


@router.get("/titanic")
def get_titanic():
    try:
        return {"summary_stats": extract_service.extract_train_data()}
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.get("/titanic/features", response_model=FeatureProfilesResponse)
def get_feature_profiles():
    try:
        return {"features": extract_service.extract_feature_profiles()}
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.get("/titanic/sub-features", response_model=SubFeaturesResponse)
def get_sub_features():
    try:
        return extract_service.extract_sub_features()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


# TitanicInteractor는 선택한 전략과 예측 결과를 인스턴스에 저장하므로,
# 동시 요청끼리 섞이지 않도록 요청마다 새로 만든다.
@router.get("/titanic/learning", response_model=LearningResponse)
def get_learning_scores():
    titanic_service = TitanicInteractor()
    try:
        titanic_service.preprocess()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
    scores = titanic_service.learning()
    return {
        "scores": [
            {"strategy": name, "accuracy": accuracy}
            for name, accuracy in scores.items()
        ]
    }


@router.get("/titanic/submission", response_model=SubmissionResponse)
def get_submission(strategy: str):
    titanic_service = TitanicInteractor()
    strategies = {item.name: item for item in titanic_service.strategies}
    if strategy not in strategies:
        raise HTTPException(
            status_code=400,
            detail=f"알 수 없는 학습 전략입니다: {strategy} (사용 가능: {', '.join(strategies)})",
        )
    try:
        titanic_service.preprocess()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
    titanic_service.modeling(strategies[strategy])
    titanic_service.postprocessing()
    return {"strategy": strategy, "rows": titanic_service.submit()}


if __name__ == "__main__":
    from fastapi import FastAPI
    from fastapi.middleware.cors import CORSMiddleware
    import uvicorn

    app = FastAPI()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )
    app.include_router(router)
    uvicorn.run(app, host="127.0.0.1", port=8080)

@router.get("/titanic/train", response_model=TrainPassengersResponse)
def get_train_passengers():
    try:
        return extract_service.extract_train_passengers()
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error

@router.get("/titanic/test")
def get_passengers():
    return None

@router.get("/titanic/survivors")
def get_survivors():
    return None

@router.get("/predict", response_model=PredictResponse)
def get_predict(request: Annotated[PredictRequest, Query()]):
    try:
        return predict_service.predict(
            PredictDto(gender=request.gender, age=request.age, pclass=request.pclass)
        )
    except TitanicDataError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
