from dataclasses import asdict
from datetime import datetime, timezone
import os

from fastapi import APIRouter, Depends, HTTPException

from shared.auth.use_cases.interactors.auth_interactor import require_admin
from ......use_cases.interactors.dev_report_interactor import DevReportInteractor
from ......use_cases.ports.repository_activity_port import ActivityGatewayError
from .....outbound.repositories.github_activity_repository import GithubActivityRepository
from ..schema.dev_report_schema import DevReportSchema

router = APIRouter(prefix="/admin/game", dependencies=[Depends(require_admin)])


def get_interactor() -> DevReportInteractor:
    name = os.getenv("GAME_REPOSITORY", "").strip()
    try:
        repository = GithubActivityRepository(name, os.getenv("GITHUB_TOKEN", "").strip())
    except ActivityGatewayError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    return DevReportInteractor(repository, name)


@router.get("/report", response_model=DevReportSchema)
def get_report(interactor: DevReportInteractor = Depends(get_interactor)):
    return DevReportSchema(**asdict(interactor.make_report(datetime.now(timezone.utc))))
