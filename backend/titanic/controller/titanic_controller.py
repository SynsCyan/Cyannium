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
async def get_titanic():
    train_data = titanic_service.extract_train_data()
    train_count = len(train_data)
    test_count = len(titanic_service.extract_test_data())
    survivor_count = sum(1 for row in train_data if row.get("Survived") == "1")
    survival_rate = (survivor_count / train_count * 100) if train_count else 0.0

    return {
        "summary_stats": [
            {"label": "학습 데이터", "value": f"{train_count}명"},
            {"label": "테스트 데이터", "value": f"{test_count}명"},
            {"label": "학습 데이터 생존자", "value": f"{survivor_count}명"},
            {"label": "학습 데이터 생존율", "value": f"{survival_rate:.1f}%"},
        ]
    }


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
