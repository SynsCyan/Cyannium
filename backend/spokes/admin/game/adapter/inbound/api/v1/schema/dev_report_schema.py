from pydantic import BaseModel


# GET /admin/game/report 응답. 키는 프론트 components/admin/game/types.ts와 일치해야 한다.
class ReportItemSchema(BaseModel):
    text: str
    url: str


class DevReportSchema(BaseModel):
    repository: str
    start: str
    end: str
    changed: bool
    working: list[ReportItemSchema]
    broken: list[ReportItemSchema]
    todo: list[ReportItemSchema]
    commits: list[ReportItemSchema]
    unknown: list[str]
