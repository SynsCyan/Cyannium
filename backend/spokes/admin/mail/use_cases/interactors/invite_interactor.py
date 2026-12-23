import re
from urllib.parse import urlencode

from ...domain.constants.mail_constants import DEFAULT_INVITE_SITE, EMAIL_PATTERN, INVITE_PATH, INVITE_SITE_ORIGINS
from ..dtos.mail_dto import MailDto
from ..ports.invite_link_port import InviteLinkPort
from ..ports.mail_repository_port import MailRepositoryPort

SUBJECT = "[CyanNium] 가입 링크를 보내 드립니다"


class InviteInteractor:
    """가입 링크를 만들어 메일로 보낸다."""

    def __init__(self, link_port: InviteLinkPort, mail_repository: MailRepositoryPort, sender: str, reply_to: str):
        self.link_port = link_port
        self.mail_repository = mail_repository
        self.sender = sender
        self.reply_to = reply_to

    def send_invite(self, email: str, origin: str | None = None) -> str:
        email = email.strip()
        if len(email) > 320 or not re.fullmatch(EMAIL_PATTERN, email):
            raise ValueError("가입 링크를 받을 이메일 주소를 확인해 주세요.")

        token = self.link_port.create_invite_token(email)
        # 링크는 허용한 사이트 주소로만 만든다. 다른 주소가 오면 기본 사이트를 쓴다.
        site = origin if origin in INVITE_SITE_ORIGINS else DEFAULT_INVITE_SITE
        link = f"{site}{INVITE_PATH}?{urlencode({'token_hash': token, 'type': 'invite'})}"
        body = (
            "안녕하세요, CyanNium입니다.\n\n"
            "아래 링크를 열어 비밀번호를 정하면 가입이 끝납니다.\n"
            f"{link}\n\n"
            "링크는 한 번만 쓸 수 있고, 시간이 지나면 만료됩니다. 만료되면 이 메일에 답장해 새 링크를 요청해 주세요.\n"
            "가입을 요청하신 적이 없다면 이 메일은 무시하셔도 됩니다."
        )
        return self.mail_repository.send(MailDto(to=email, subject=SUBJECT, body=body), self.sender, self.reply_to)
