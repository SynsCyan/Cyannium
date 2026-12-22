"""기능 폴더 안에 헥사고날 + 클린 + DDD 구조의 폴더와 기본 파일을 만든다.

사용법: python .claude/skills/cyan-clean/scripts/scaffold.py backend/spokes/<기능>

- 기능 폴더가 없으면 상위 폴더까지 함께 만든다 (backend 안에서만).
- 이미 내용이 있는 파일은 건드리지 않는다. 비어 있는 .py 파일에만 기본 클래스를 넣는다.
- backend부터 기능 폴더까지, 그리고 만든 패키지 폴더마다 빈 __init__.py를 만든다.
- 규칙은 .claude/rules/naming-convention.md를 따른다.
"""

from __future__ import annotations

import argparse
import ast
import sys
from pathlib import Path

# 기능 폴더 기준 파일 목록. {n}은 기능 폴더 이름으로 바뀐다.
FILES: tuple[str, ...] = (
    # adapter/inbound: 바깥에서 들어오는 요청 (에이전트, REST API)
    "adapter/inbound/agent/{n}_agent_controller.py",
    "adapter/inbound/agent/{n}_agent_presenter.py",
    "adapter/inbound/agent/{n}_intent_keywords.py",
    "adapter/inbound/api/v1/presenter/{n}_presenter.py",
    "adapter/inbound/api/v1/router/{n}_router.py",
    "adapter/inbound/api/v1/schema/{n}_schema.py",
    "adapter/inbound/api/v1/view_model/{n}_view_model.py",
    # adapter/outbound: 바깥으로 나가는 연결 (DB)
    "adapter/outbound/mappers/{n}_mapper.py",
    "adapter/outbound/orm/{n}_orm.py",
    "adapter/outbound/repositories/supabase_{n}_repository.py",
    # domain: 업무 규칙 (DDD)
    "domain/entities/{n}_entity.py",
    # use_cases: 응용 규칙 (클린 아키텍처)
    "use_cases/dtos/{n}_dto.py",
    "use_cases/interactors/{n}_interactor.py",
    "use_cases/ports/{n}_input_port.py",
    "use_cases/ports/{n}_output_port.py",
    "use_cases/ports/{n}_repository_port.py",
)

# 파일 없이 폴더(패키지)만 만드는 곳.
PACKAGES: tuple[str, ...] = (
    "domain/constants",
    "domain/vos",
)

# __init__.py 없이 만드는 데이터 폴더.
DATA_DIR = "data"

# __init__.py를 넣지 않는 폴더 이름.
NO_INIT_DIRS = {"data", "controller", "__pycache__"}


def is_link(path: Path) -> bool:
    """심볼릭 링크와 Windows 정션은 거부해서 프로젝트 밖에 쓰지 않게 한다."""
    is_junction = getattr(path, "is_junction", None)
    return path.is_symlink() or bool(is_junction and is_junction())


def project_root() -> Path:
    """이 스크립트에서 위로 올라가며 .git이 있는 폴더를 찾는다."""
    for candidate in Path(__file__).resolve().parents:
        if (candidate / ".git").exists():
            return candidate
    raise ValueError("프로젝트 최상위 폴더(.git)를 찾지 못했습니다. --root로 지정하세요.")


def class_name(path: Path) -> str | None:
    """파일명을 파스칼 표기법으로 바꾼 클래스명. 클래스를 만들지 않는 파일이면 None."""
    if path.name == "__init__.py" or path.stem.endswith("_controller"):
        return None
    return "".join(word[:1].upper() + word[1:] for word in path.stem.split("_"))


def default_source(path: Path) -> str:
    name = class_name(path)
    if name is None:
        return ""
    return f"class {name}:\n\n    def __init__(self):\n        pass\n"


def resolve_target(root: Path, target: str) -> tuple[Path, Path]:
    """기능 폴더와 backend 폴더를 돌려준다. 기능 폴더는 backend 안이어야 하고, 없으면 scaffold가 만든다."""
    backend = (root / "backend").resolve(strict=True)
    raw = Path(target)
    path = raw if raw.is_absolute() else root / raw
    if path.exists() and not path.is_dir():
        raise ValueError(f"기능 폴더 자리에 파일이 있습니다: {target}")
    if is_link(path):
        raise ValueError(f"링크 폴더는 쓸 수 없습니다: {target}")
    # 없는 폴더도 경로를 정리해서(.., 링크 상위 폴더 포함) backend 안인지 확인한다.
    resolved = path.resolve()
    if resolved == backend or not resolved.is_relative_to(backend):
        raise ValueError(f"기능 폴더는 backend 안에 있어야 합니다: {target}")
    if not resolved.name.isidentifier() or resolved.name != resolved.name.lower():
        raise ValueError(f"기능 폴더 이름은 영어 소문자 snake_case여야 합니다: {resolved.name}")
    if NO_INIT_DIRS.intersection(resolved.relative_to(backend).parts):
        raise ValueError(f"data·controller 폴더 안에는 만들 수 없습니다: {target}")
    return resolved, backend


def build_plan(target: Path, backend: Path) -> tuple[list[Path], dict[Path, str]]:
    """만들 폴더와 파일(경로 -> 기본 내용)을 정한다."""
    name = target.name
    directories: list[Path] = []

    def add_dir(directory: Path) -> None:
        if directory not in directories:
            directories.append(directory)

    # backend부터 기능 폴더까지의 상위 폴더
    current = backend
    add_dir(current)
    for part in target.relative_to(backend).parts:
        current = current / part
        add_dir(current)

    files: dict[Path, str] = {}
    relatives = [Path(f.format(n=name)) for f in FILES]
    for relative in [r.parent for r in relatives] + [Path(p) for p in PACKAGES]:
        current = target
        for part in relative.parts:
            current = current / part
            add_dir(current)
    for relative in relatives:
        path = target / relative
        files[path] = default_source(path)

    # 패키지 폴더마다 빈 __init__.py (데이터·컨트롤러 폴더 제외)
    for directory in directories:
        if directory.name not in NO_INIT_DIRS:
            files.setdefault(directory / "__init__.py", "")

    add_dir(target / DATA_DIR)
    files[target / DATA_DIR / ".gitkeep"] = ""
    return directories, files


def scaffold(target: Path, backend: Path) -> tuple[list[Path], list[Path], list[Path]]:
    created: list[Path] = []
    filled: list[Path] = []
    skipped: list[Path] = []
    directories, files = build_plan(target, backend)

    # 파일을 건드리기 전에 모두 검사한다.
    for directory in directories:
        if is_link(directory) or (directory.exists() and not directory.is_dir()):
            raise ValueError(f"폴더 자리에 다른 것이 있습니다: {directory}")
    for path, source in files.items():
        if is_link(path) or (path.exists() and not path.is_file()):
            raise ValueError(f"파일 자리에 다른 것이 있습니다: {path}")
        if path.suffix == ".py":
            ast.parse(source, filename=str(path))

    for directory in directories:
        directory.mkdir(exist_ok=True)
    for path, source in files.items():
        try:
            # 새로 만들 때만 쓴다. 이미 있는 파일은 잘라내지 않는다.
            with path.open("x", encoding="utf-8", newline="\n") as handle:
                handle.write(source)
            created.append(path)
        except FileExistsError:
            # 이미 있는 빈 .py 파일에는 기본 클래스를 넣는다.
            if source and path.stat().st_size == 0:
                path.write_text(source, encoding="utf-8", newline="\n")
                filled.append(path)
            else:
                skipped.append(path)
    return created, filled, skipped


def main() -> int:
    # 파이프로 넘겨도 한글이 깨지지 않게 UTF-8로 출력한다.
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("target", help="기능 폴더 경로 (예: backend/spokes/abc)")
    parser.add_argument("--root", type=Path, help="프로젝트 최상위 폴더 (테스트용, 생략 가능)")
    args = parser.parse_args()
    try:
        root = (args.root if args.root is not None else project_root()).resolve(strict=True)
        target, backend = resolve_target(root, args.target)
        created, filled, skipped = scaffold(target, backend)
        print(f"대상: {target.relative_to(root).as_posix()}")
        for label, paths in (("생성", created), ("채움", filled), ("유지", skipped)):
            for path in paths:
                name = class_name(path) if path.suffix == ".py" else None
                suffix = f" -> {name}" if name and label != "유지" else ""
                print(f"{label}  {path.relative_to(root).as_posix()}{suffix}")
        print(f"완료: 생성 {len(created)}, 채움 {len(filled)}, 유지 {len(skipped)}")
        return 0
    except (ValueError, OSError) as error:
        print(f"오류: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
