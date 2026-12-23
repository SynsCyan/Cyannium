from dataclasses import asdict
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query

from shared.auth.use_cases.interactors.auth_interactor import require_admin
from ......domain.entities.dev_report import DevReport
from ......use_cases.interactors.dev_report_interactor import DevReportInteractor
from .....outbound.repositories.json_dev_report_repository import JsonDevReportRepository
from ..schema.dev_report_schema import DevReportListSchema, DevReportSchema, ReportItemSchema

# 게임 개발실은 관리자 화면 안에 있어서 보고도 관리자만 본다.
router = APIRouter(prefix="/admin/dev-reports", dependencies=[Depends(require_admin)])


def get_interactor() -> DevReportInteractor:
    return DevReportInteractor(JsonDevReportRepository())


def to_schema(report: DevReport) -> DevReportSchema:
    def items(rows):
        return [ReportItemSchema(**asdict(row)) for row in rows]

    return DevReportSchema(
        date=report.day.isoformat(),
        title=report.title,
        period=report.period,
        source=report.source,
        commit_count=report.commit_count,
        done=items(report.done),
        not_done=items(report.not_done),
        next=items(report.next_steps),
    )


@router.get("", response_model=DevReportListSchema)
def list_reports(
    limit: int = Query(14, ge=1, le=DevReportInteractor.MAX_LIMIT),
    interactor: DevReportInteractor = Depends(get_interactor),
):
    return DevReportListSchema(reports=[to_schema(report) for report in interactor.list_reports(limit)])


@router.get("/{day}", response_model=DevReportSchema)
def get_report(day: date, interactor: DevReportInteractor = Depends(get_interactor)):
    try:
        return to_schema(interactor.get_report(day))
    except LookupError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
