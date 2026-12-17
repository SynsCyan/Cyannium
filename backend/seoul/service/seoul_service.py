from ..model.seoul_model import SeoulModel


class SeoulService:
    def get_seoul(self) -> SeoulModel:
        return SeoulModel(message="Seoul page")
