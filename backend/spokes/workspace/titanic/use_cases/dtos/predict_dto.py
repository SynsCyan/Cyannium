from dataclasses import dataclass


# 예측 입력값. 검증은 adapter의 PredictRequest 스키마가 맡는다.
@dataclass(frozen=True)
class PredictDto:
    gender: str
    age: float
    pclass: int
