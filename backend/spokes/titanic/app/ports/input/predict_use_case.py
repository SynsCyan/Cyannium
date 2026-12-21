from abc import ABC, abstractmethod

from ...dtos.predict_dto import PredictDto


class PredictUseCase(ABC):

    @abstractmethod
    def predict(self, request: PredictDto) -> dict[str, bool | float]:
        ...
