"""saju 구조를 본뜬 MVC 도메인 폴더를 backend 안에 만든다. 이미 있는 파일은 덮어쓰지 않는다.

사용법: python .claude/skills/cyan-mvc/scripts/create_mvc.py <도메인> [--standalone]
"""

import argparse
import keyword
import re
import sys
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parent.parent
PROJECT_DIR = SKILL_DIR.parents[2]
TEMPLATE_DIR = SKILL_DIR / "templates"

# 만들 파일 → 템플릿. None이면 빈 파일을 만든다.
DOMAIN_FILES = {
    "controller/{domain}_controller.py": "controller/domain_controller.py.tmpl",
    "data/.gitkeep": None,  # Git은 빈 폴더를 저장하지 않으므로 빈 파일을 둔다.
    "model/__init__.py": None,
    "model/{domain}_model.py": "model/domain_model.py.tmpl",
    "service/__init__.py": None,
    "service/{domain}_service.py": "service/domain_service.py.tmpl",
}
# 독립 서버에만 필요한 파일. backend 안의 도메인은 backend의 것을 함께 쓴다.
SERVER_FILES = {
    "main.py": "main.py.tmpl",
    "requirements.txt": "requirements.txt.tmpl",
    ".vercelignore": "vercelignore.tmpl",
}


def render(template: str | None, domain: str, in_backend: bool) -> str:
    if template is None:
        return ""
    text = (TEMPLATE_DIR / template).read_text(encoding="utf-8")
    class_name = "".join(part.capitalize() for part in domain.split("_"))
    # 독립 서버는 도메인 폴더가 실행 위치라 상대 import(..)를 쓸 수 없다.
    return (
        text.replace("__root__", ".." if in_backend else "")
        .replace("__domain__", domain)
        .replace("__Domain__", class_name)
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="MVC 도메인 폴더를 만든다.")
    parser.add_argument("domain", help="도메인 이름(영어 소문자 snake_case)")
    parser.add_argument("--standalone", action="store_true", help="backend 대신 최상위 폴더에 독립 서버로 만든다")
    args = parser.parse_args()

    domain = args.domain
    if not re.fullmatch(r"[a-z][a-z0-9]*(_[a-z0-9]+)*", domain) or keyword.iskeyword(domain):
        print(f"오류: 도메인 이름은 영어 소문자 snake_case여야 합니다: {domain}", file=sys.stderr)
        return 1

    in_backend = not args.standalone
    parent = PROJECT_DIR / "backend" if in_backend else PROJECT_DIR
    if not parent.is_dir():
        print(f"오류: 폴더가 없습니다: {parent}", file=sys.stderr)
        return 1

    files = DOMAIN_FILES if in_backend else DOMAIN_FILES | SERVER_FILES
    for name, template in files.items():
        path = parent / domain / name.format(domain=domain)
        label = path.relative_to(PROJECT_DIR).as_posix()
        if path.exists():
            print(f"건너뜀(이미 있음): {label}")
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(render(template, domain, in_backend), encoding="utf-8", newline="\n")
        print(f"생성: {label}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
