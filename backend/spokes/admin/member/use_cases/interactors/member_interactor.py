from collections.abc import Callable
from dataclasses import replace

from ..dtos.member_dto import MemberDto, MemberLogDto
from ..ports.member_repository_port import MemberGatewayError, MemberRepositoryPort


class MemberInteractor:
    """회원 목록과 이용 정지·해제·삭제. 관리자 계정은 바꿀 수 없고, 한 일은 모두 기록한다."""

    LOG_LIMIT = 20

    def __init__(self, repository: MemberRepositoryPort, is_admin_email: Callable[[str], bool]):
        self.repository = repository
        self.is_admin_email = is_admin_email

    def list_members(self) -> list[MemberDto]:
        members = [replace(member, is_admin=self.is_admin_email(member.email)) for member in self.repository.list_members()]
        return sorted(members, key=lambda member: member.created_at, reverse=True)

    def list_logs(self) -> list[MemberLogDto]:
        return self.repository.list_logs(self.LOG_LIMIT)

    def set_banned(self, actor_email: str, member_id: str, banned: bool) -> MemberDto:
        member = self._changeable(member_id)
        action = "ban" if banned else "unban"
        self._logged(actor_email, action, member, lambda: self.repository.set_banned(member.id, banned))
        return replace(member, banned=banned)

    def delete_member(self, actor_email: str, member_id: str, confirm_email: str) -> MemberDto:
        member = self._changeable(member_id)
        if not member.email or confirm_email.strip().lower() != member.email.lower():
            raise ValueError("입력한 이메일이 삭제할 회원의 이메일과 다릅니다.")
        self._logged(actor_email, "delete", member, lambda: self.repository.delete_member(member.id))
        return member

    def _changeable(self, member_id: str) -> MemberDto:
        member = self.repository.get_member(member_id)
        if self.is_admin_email(member.email):
            raise PermissionError("관리자 계정은 정지하거나 삭제할 수 없습니다.")
        return member

    def _logged(self, actor_email: str, action: str, member: MemberDto, run: Callable[[], None]) -> None:
        """먼저 기록을 남긴다. 기록할 수 없으면 아무것도 바꾸지 않는다."""
        log_id = self.repository.start_log(actor_email, action, member)
        try:
            run()
        except Exception:
            self._finish(log_id, "failed")
            raise
        self._finish(log_id, "done")

    def _finish(self, log_id: int, result: str) -> None:
        # 이미 끝난 일이므로, 결과를 적지 못해도 오류로 돌려주지 않는다. 기록은 '시작함'으로 남는다.
        try:
            self.repository.finish_log(log_id, result)
        except MemberGatewayError as error:
            print(f"[MEMBER] 기록 {log_id}의 결과({result})를 적지 못했습니다: {error}")
