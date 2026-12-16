from abc import ABC, abstractmethod
from collections.abc import Sequence

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler 

class LearningStrategy(ABC):
    name: str

    @abstractmethod
    def create_model(self):
        """Return a new scikit-learn estimator."""

    def create_pipeline(
        self,
        nominal: Sequence[str] = ("Gender", "Title", "Embarked"),
        ordinal: Sequence[str] = ("Pclass", "AgeGroup", "FareBand"),
    ) -> Pipeline:
        preprocessing = ColumnTransformer(
            [
                ("nominal", OneHotEncoder(handle_unknown="ignore"),
                 list(nominal)),
                ("ordinal", StandardScaler(),
                 list(ordinal)),
            ],
            sparse_threshold=0.0,  # GaussianNB needs dense input.
        )
        return Pipeline([
            ("preprocessing", preprocessing),
            ("model", self.create_model()),
        ])

    def execute(self, train: pd.DataFrame, label: pd.Series) -> float:
        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
        scores = cross_val_score(
            self.create_pipeline(), train, label,
            cv=cv, scoring="accuracy", error_score="raise",
        )
        return float(scores.mean())