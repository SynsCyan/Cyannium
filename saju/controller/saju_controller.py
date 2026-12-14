from fastapi import APIRouter

router = APIRouter(prefix="/saju")

@router.get("") 
def feature():
    return {"message": "Saju page"}