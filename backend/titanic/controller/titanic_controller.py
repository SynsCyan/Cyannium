from pathlib import Path
import sys

BACKEND_DIR = str(Path(__file__).resolve().parents[2])
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from fastapi import APIRouter
from titanic.service.titanic_service import TitanicService

router = APIRouter()
titanic_service = TitanicService()


@router.get("/titanic")
def get_titanic():
    return {"summary_stats": titanic_service.extract_train_data()}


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

@router.get("/titanic/train")
def get_train_passengers():
    return None

@router.get("/titanic/test")
def get_passengers():
    return None

@router.get("/titanic/survivors")
def get_survivors():
    return None