# 파이썬 파일
from datetime import datetime
import os
from pathlib import Path
import re

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import httpx
from pydantic import BaseModel
from admin.controller.admin_controller import router as admin_router
from auth.controller.auth_controller import router as auth_router
from auth.service.auth_service import require_user
from launcher.feature.controller.feature_controller import router as feature_router
from seoul.controller.seoul_controller import router as seoul_router
from titanic.controller.titanic_controller import router as titanic_router

load_dotenv(Path(__file__).resolve().parent / ".env")

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()

DEFAULT_CORS_ORIGINS = [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "https://www.cyannium.com",
    "https://cyannium.com",
]
# 추가 허용 출처는 CORS_ORIGINS 환경변수에 쉼표로 구분해 지정한다.
EXTRA_CORS_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=DEFAULT_CORS_ORIGINS + EXTRA_CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)
app.include_router(titanic_router)
app.include_router(feature_router, dependencies=[Depends(require_user)])
app.include_router(seoul_router)
app.include_router(auth_router)
app.include_router(admin_router)

CAPITALS = {
    "한국": "서울",
    "대한민국": "서울",
    "미국": "워싱턴 D.C.",
    "일본": "도쿄",
    "중국": "베이징",
}

PLANETS = {
    "수성": "1번째",
    "금성": "2번째",
    "지구": "3번째",
    "화성": "4번째",
    "목성": "5번째",
    "토성": "6번째",
    "천왕성": "7번째",
    "해왕성": "8번째",
}

CURRENCIES = {
    "한국": "원",
    "미국": "달러",
    "일본": "엔",
    "중국": "위안",
    "영국": "파운드",
}

# '한국 수도는 어디야?'와 같은 질문 형식
CAPITAL_QUESTION = re.compile(
    r"(대한민국|한국|미국|일본|중국)(?:\s*의)?\s*수도"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

# '수성은 몇 번째야?' 또는 '수성은 어디야?'와 같은 질문 형식
PLANET_QUESTION = re.compile(
    r"(수성|금성|지구|화성|목성|토성|천왕성|해왕성)(?:\s*은|는)?\s*"
    r"(?:몇\s*번째(?:야|예요|인가요|입니까)?|어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

# '한국 화폐는 뭐야?', '미국 통화는 뭐야?'와 같은 질문 형식으로 수정
CURRENCIES_QUESTION = re.compile(
    r"(한국|미국|일본|중국|영국)(?:\s*의)?\s*(?:화폐|통화|돈)(?:\s*[는가|은])?\s*"
    r"(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)


class Question(BaseModel):
    question: str


class LoginRequest(BaseModel):
    email: str
    password: str


@app.post("/login")
async def login(data: LoginRequest):
    email = data.email.strip()
    if not email or not data.password:
        raise HTTPException(status_code=400, detail="이메일과 비밀번호를 입력해 주세요.")


    if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
        raise HTTPException(status_code=500, detail="Supabase 환경 변수가 설정되지 않았습니다.")

# 프론트에서 넘어온 이메일 과 진입시간을 작성하는 로그
    print(f"[LOGIN] email={email}, time={datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
                headers={
                    "apikey": SUPABASE_PUBLISHABLE_KEY,
                    "Content-Type": "application/json",
                },
                json={"email": email, "password": data.password},
            )
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail="Supabase 인증 서버에 연결할 수 없습니다.") from exc

    payload = response.json() if response.content else {}

    if response.status_code == 200 and payload.get("access_token"):
        user = payload.get("user") or {}
        return {
            "ok": True,
            "user": {
                "id": user.get("id"),
                "email": user.get("email", email),
            },
            # 브라우저가 로그인을 유지하고, 보호된 API를 부를 때 쓴다.
            "session": {
                "access_token": payload["access_token"],
                "refresh_token": payload.get("refresh_token"),
            },
        }

    error_text = (
        payload.get("error_description")
        or payload.get("msg")
        or payload.get("message")
        or ""
    )
    if "email not confirmed" in error_text.lower():
        raise HTTPException(status_code=401, detail="이메일 인증이 완료되지 않았습니다.")

    raise HTTPException(status_code=401, detail="이메일 또는 비밀번호가 올바르지 않습니다.")


RECIPIENT_EMAIL = "synscyan@gmail.com"
ALLOWED_MAIL_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".bmp",
    ".svg",
    ".pdf",
    ".txt",
    ".doc",
    ".docx",
    ".hwp",
    ".hwpx",
}


@app.post("/send-mail")
async def send_mail(
    reply_email: str = Form(...),
    content: str = Form(...),
    files: list[UploadFile] = File(default_factory=list),
):
    sender = reply_email.strip()
    body = content.strip()
    if not sender or not body:
        raise HTTPException(status_code=400, detail="회신받을 이메일과 내용을 입력해 주세요.")

    if len(files) > 3:
        raise HTTPException(status_code=400, detail="첨부파일은 최대 3개까지 첨부할 수 있습니다.")

    attached_names: list[str] = []
    for upload in files:
        filename = upload.filename or ""
        ext = Path(filename).suffix.lower()
        if ext not in ALLOWED_MAIL_EXTENSIONS:
            raise HTTPException(status_code=400, detail="지원하지 않는 첨부파일 형식입니다.")
        attached_names.append(filename)

    print(
        f"[MAIL] to={RECIPIENT_EMAIL}, reply_to={sender}, "
        f"files={attached_names}, time={datetime.now().strftime('%Y-%m-%d %H:%M:%S')}, "
        f"content={body!r}"
    )

    return {"ok": True, "message": "메일이 전송되었습니다."}


@app.post("/chat", dependencies=[Depends(require_user)])
def chat(data: Question):
    text = data.question.strip()
    
    # 1. 수도 질문 매칭 (CAPITALS_QUESTION -> CAPITAL_QUESTION 수정)
    match_capital = CAPITAL_QUESTION.fullmatch(text)
    if match_capital:
        country = match_capital.group(1)
        return {"answer": f"{CAPITALS[country]} 입니다."}

    # 2. 행성 질문 매칭
    match_planet = PLANET_QUESTION.fullmatch(text)
    if match_planet:
        planet = match_planet.group(1) # country 대신 planet으로 변경
        return {"answer": f"{PLANETS[planet]} 입니다."}

    # 3. 화폐 질문 매칭
    match_currency = CURRENCIES_QUESTION.fullmatch(text)
    if match_currency:
        currency_country = match_currency.group(1) # country 대신 currency_country로 변경
        return {"answer": f"{CURRENCIES[currency_country]} 입니다."}

    return {"answer": "해당 정보가 없습니다."}
