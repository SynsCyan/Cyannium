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
