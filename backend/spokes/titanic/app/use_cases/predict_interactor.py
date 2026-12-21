import pandas as pd

from ..dtos.predict_dto import PredictDto
from ..ports.input.predict_use_case import PredictUseCase
from ...domain.entities.titanic_model import TitanicModel
from ...domain.strategy.logistic_regression_strategy import LogisticRegressionStrategy
from .titanic_interactor import TitanicInteractor


class PredictInteractor(PredictUseCase):
    """화면에서 입력한 성별, 나이, 객실 등급만으로 생존 여부를 예측한다."""

    NOMINAL_COLUMNS = ["Gender"]
    ORDINAL_COLUMNS = ["Pclass", "AgeGroup"]
    FEATURE_COLUMNS = NOMINAL_COLUMNS + ORDINAL_COLUMNS

    def __init__(self):
        # 학습 데이터는 바뀌지 않으므로 첫 예측 때 한 번만 학습해 다시 쓴다.
        self.estimator = None

    def _get_estimator(self):
        if self.estimator is None:
            titanic_service = TitanicInteractor()
            titanic_service.preprocess()
            estimator = LogisticRegressionStrategy().create_pipeline(
                nominal=self.NOMINAL_COLUMNS, ordinal=self.ORDINAL_COLUMNS
            )
            estimator.fit(titanic_service.train[self.FEATURE_COLUMNS], titanic_service.label)
            self.estimator = estimator
        return self.estimator

    def predict(self, request: PredictDto) -> dict[str, bool | float]:
        # 반환 키는 프론트 PredictResponse 타입과 반드시 일치해야 한다.
        # 학습할 때와 같은 규칙으로 인코딩한다. 입력받지 않은 값은 예측에 쓰지 않는다.
        passenger = TitanicModel(
            passenger_id=0, survived=None, pclass=request.pclass, name="",
            gender=request.gender, age=request.age, sib_sp=0, parch=0,
            ticket="", fare=None, cabin=None, embarked=None,
        )
        features = pd.DataFrame([passenger.to_features()])[self.FEATURE_COLUMNS]
        probability = float(self._get_estimator().predict_proba(features)[0, 1])
        return {
            "survived": probability >= 0.5,
            "survival_probability": round(probability * 100, 1),
        }
