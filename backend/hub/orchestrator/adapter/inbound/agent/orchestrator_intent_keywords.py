import re


class OrchestratorIntentKeywords:
    """지시에 든 키워드로 담당 에이전트를 고른다. 여러 명에 해당하면 모두 고른다."""

    KEYWORDS = {
        "agent_architect": ("architect", "아키텍트", "아키텍처", "설계"),
        "agent_dba": ("dba", "db", "sql", "데이터베이스", "테이블", "쿼리"),
        "agent_operator": ("operator", "오퍼레이터", "운영", "모니터링", "장애"),
        "agent_publisher": ("publisher", "퍼블리셔", "퍼블리싱", "마크업", "html", "css"),
        "agent_devops": ("devops", "데브옵스", "배포", "인프라", "docker", "도커"),
        "agent_dev": ("dev", "developer", "디벨로퍼", "api", "코드", "구현", "기능", "버그", "고쳐", "개발해", "리팩토링"),
        "agent_qa": ("qa", "테스트", "검증", "리뷰", "점검", "품질"),
        "agent_research": ("research", "리서치", "조사", "검색", "자료", "문서", "찾아", "요약"),
        "agent_mail": ("mail", "email", "메일", "수신함"),
        "agent_communicator": ("communicator", "메시지", "팀원", "연락", "공지", "오피스", "페르소나"),
        "agent_game": ("game", "게임", "개발 보고"),
    }

    def find_agents(self, order: str) -> list[str]:
        text = " ".join(order.lower().split())
        return [
            agent_id
            for agent_id, keywords in self.KEYWORDS.items()
            if any(self._contains(text, keyword) for keyword in keywords)
        ]

    @staticmethod
    def _contains(text: str, keyword: str) -> bool:
        if not keyword.isascii():
            return keyword in text
        # 영어는 device의 dev처럼 다른 단어의 일부인 경우를 뺀다. "qa에게"처럼 조사가 붙는 것은 괜찮다.
        return re.search(rf"(?<![a-z0-9]){re.escape(keyword)}(?![a-z0-9])", text) is not None
