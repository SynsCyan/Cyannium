from pydantic import BaseModel


# GET /admin/dev-reports 응답. 키는 프론트 components/admin/office/dev-report-types.ts와 일치해야 한다.
class ReportItemSchema(BaseModel):
    text: str
    commit: str
    url: str


class DevReportSchema(BaseModel):
    date: str
    title: str
    period: str
    source: str
    commit_count: int
    done: list[ReportItemSchema]
    not_done: list[ReportItemSchema]
    next: list[ReportItemSchema]


class DevReportListSchema(BaseModel):
    reports: list[DevReportSchema]
