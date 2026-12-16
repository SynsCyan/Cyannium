from ..model.cctv_model import CctvModel


class CctvService:
    def get_cctv(self) -> CctvModel:
        return CctvModel(message="Cctv page")
