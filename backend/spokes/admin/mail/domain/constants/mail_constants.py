# 관리자 메일 보내기 제한. 문의 폼(/send-mail)과 같은 기준이다.
MAX_ATTACHMENTS = 3
MAX_MAIL_BYTES = 20 * 1024 * 1024
MAX_SUBJECT_LENGTH = 200
MAX_BODY_LENGTH = 50_000
ALLOWED_EXTENSIONS = frozenset({
    ".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg",
    ".pdf", ".txt", ".doc", ".docx", ".hwp", ".hwpx",
    ".xlsx", ".xls", ".csv", ".zip",
})

# 받은편지함 한 페이지에 보여 줄 메일 수 (Resend는 최대 100)
INBOX_PAGE_SIZE = 20

EMAIL_PATTERN = r"[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+"
# Resend 메일·첨부파일 ID. 주소에 넣기 전에 이 모양인지 확인한다.
ID_PATTERN = r"[A-Za-z0-9_-]{1,100}"

# 가입 링크가 열릴 사이트. 요청한 화면의 주소(Origin)가 이 목록에 있으면 그 주소로 보낸다.
INVITE_SITE_ORIGINS = (
    "https://www.cyannium.com",
    "https://cyannium.com",
    "http://127.0.0.1:5173",
    "http://localhost:5173",
)
DEFAULT_INVITE_SITE = "https://www.cyannium.com"
# 가입 링크를 연 뒤 비밀번호를 정하는 화면
INVITE_PATH = "/auth/invite"
