# 파이썬 파일
import base64
from datetime import datetime
import os
from pathlib import Path
import re
import resend

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import httpx
from pydantic import BaseModel
from shared.auth.adapter.inbound.api.v1.router.auth_router import router as auth_router
from shared.auth.use_cases.interactors.auth_interactor import require_user
from spokes.launcher.feature.adapter.inbound.api.v1.router.feature_router import router as feature_router
from spokes.admin.mail.adapter.inbound.api.v1.router.contact_router import router as contact_router
from spokes.admin.mail.adapter.inbound.api.v1.router.mail_router import router as mail_router
from spokes.admin.member.adapter.inbound.api.v1.router.member_router import router as member_router
from spokes.workspace.chat.adapter.inbound.api.v1.router.chat_router import router as chat_router
from spokes.workspace.dev_report.adapter.inbound.api.v1.router.dev_report_router import router as dev_report_router
from spokes.workspace.chat.adapter.inbound.api.v1.router.team_api_router import router as team_api_router
from spokes.workspace.office.adapter.inbound.api.v1.router.office_router import router as office_router
from spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router import router as seoul_router
from spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router import router as titanic_router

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
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)
app.include_router(titanic_router)
app.include_router(feature_router, dependencies=[Depends(require_user)])
app.include_router(seoul_router)
app.include_router(auth_router)
app.include_router(mail_router)
app.include_router(contact_router)
app.include_router(member_router)
app.include_router(office_router)
app.include_router(chat_router)
app.include_router(team_api_router)
app.include_router(dev_report_router)


resend.api_key = os.getenv("RESEND_API_KEY")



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
    if "banned" in error_text.lower():
        raise HTTPException(status_code=403, detail="이용이 정지된 계정입니다. 관리자에게 문의해 주세요.")
    if "email not confirmed" in error_text.lower():
        raise HTTPException(status_code=401, detail="이메일 인증이 완료되지 않았습니다.")

    raise HTTPException(status_code=401, detail="이메일 또는 비밀번호가 올바르지 않습니다.")


RECIPIENT_EMAIL = "hi@cyannium.com"
# 보내는 주소. Resend에서 인증한 도메인이어야 하고, MAIL_FROM 환경변수로 바꿀 수 있다.
SENDER_EMAIL = os.getenv("MAIL_FROM", "").strip() or "CyanNium <noreply@cyannium.com>"
MAX_MAIL_BYTES = 20 * 1024 * 1024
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
def send_mail(
    reply_email: str = Form(...),
    content: str = Form(...),
    files: list[UploadFile] = File(default_factory=list),
):
    sender = reply_email.strip()
    body = content.strip()
    if not sender or not body:
        raise HTTPException(status_code=400, detail="회신받을 이메일과 내용을 입력해 주세요.")
    if not re.fullmatch(r"[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+", sender):
        raise HTTPException(status_code=400, detail="회신받을 이메일 주소를 확인해 주세요.")

    if len(files) > 3:
        raise HTTPException(status_code=400, detail="첨부파일은 최대 3개까지 첨부할 수 있습니다.")

    attachments: list[resend.Attachment] = []
    total_bytes = 0
    for upload in files:
        filename = upload.filename or ""
        ext = Path(filename).suffix.lower()
        if ext not in ALLOWED_MAIL_EXTENSIONS:
            raise HTTPException(status_code=400, detail="지원하지 않는 첨부파일 형식입니다.")
        data = upload.file.read()
        total_bytes += len(data)
        if total_bytes > MAX_MAIL_BYTES:
            raise HTTPException(status_code=413, detail="첨부파일은 모두 합쳐 20MB까지 보낼 수 있습니다.")
        attachments.append(
            {"filename": filename, "content": base64.b64encode(data).decode("ascii")}
        )

    try:
        resend.Emails.send({
            "from": SENDER_EMAIL,
            "to": [RECIPIENT_EMAIL],
            "reply_to": sender,
            "subject": f"[CyanNium 문의] {sender}",
            "text": body,
            "attachments": attachments,
        })
    except Exception as error:
        # 자세한 원인은 서버 로그에만 남긴다.
        print(f"[MAIL] 전송 실패: {type(error).__name__}: {error}")
        raise HTTPException(
            status_code=502, detail="메일을 보내지 못했습니다. 잠시 후 다시 시도해 주세요."
        ) from error

    return {"ok": True, "message": "메일이 전송되었습니다."}


