from abc import ABC, abstractmethod


class ExtractUseCase(ABC):

    @abstractmethod
    def extract_train_data(self) -> dict[str, int | float]:
        ...

    @abstractmethod
    def extract_train_passengers(self) -> dict[str, list[dict]]:
        ...

    @abstractmethod
    def extract_feature_profiles(self) -> list[dict[str, str | int | float | None]]:
        ...

    @abstractmethod
    def extract_sub_features(self) -> dict[str, list[dict[str, str | int | float | None]]]:
        ...
