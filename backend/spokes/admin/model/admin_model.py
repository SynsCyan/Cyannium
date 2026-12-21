from datetime import datetime

from pydantic import BaseModel


# 아래 응답의 키는 프론트 components/admin/admin-dashboard.tsx의 타입과 일치해야 한다.
class Member(BaseModel):
    id: str
    email: str
    provider: str
    created_at: datetime
    last_sign_in_at: datetime | None


class MemberListResponse(BaseModel):
    total: int
    members: list[Member]


class EnvStatus(BaseModel):
    name: str
    is_set: bool


class ServerStatusResponse(BaseModel):
    supabase_ok: bool
    can_save_files: bool
    envs: list[EnvStatus]


class UploadedFile(BaseModel):
    name: str
    size_bytes: int
    modified_at: datetime
