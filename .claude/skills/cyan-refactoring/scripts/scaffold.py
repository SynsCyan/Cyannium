"""MVC 구조(controller·model·service·repository)의 기능 폴더를 헥사고날 + 클린 + DDD 구조로 옮긴다.

사용법: python .claude/skills/cyan-refactoring/scripts/scaffold.py backend/spokes/<기능> [--dry-run]

titanic·seoul 패턴에 따라 파일을 옮긴다.
- controller/*_controller.py   -> adapter/inbound/api/v1/router/*_router.py
- model/*.py (Pydantic만 있음)   -> adapter/inbound/api/v1/schema/
- model/*.py (그 밖의 모델)      -> domain/entities/
- service/*_handler.py         -> domain/handler/   (_strategy, _builder도 같은 방식)
- service/*.py                 -> use_cases/interactors/
- repository/*.py              -> adapter/outbound/repositories/

옮긴 뒤 이름도 폴더에 맞춘다 (폴더 이름의 단수형으로 끝나게).
- domain/entities/*_model.py        -> *_entity.py      (클래스 CctvModel -> CctvEntity)
- use_cases/interactors/*_service.py -> *_interactor.py  (클래스 FeatureService -> FeatureInteractor)
  파일명과 짝인 클래스만 바꾸고, 그 클래스를 import해서 쓰는 곳도 backend 전체에서 고친다.

옮기거나 이름을 바꿀 자리에 빈 파일(내용 없음, 또는 class와 pass만 있는 기본 코드)이 있으면
원래 파일 내용으로 바꾸고 원래 파일은 지운다. 내용이 있는 파일이 있으면 충돌로 본다.

옮긴 모듈을 가리키는 import는 backend 전체에서 고친다. 옮긴 파일의 상대 import도 새 위치에 맞게 고친다.
모두 검사한 뒤에만 파일을 바꾼다. 충돌이 하나라도 있으면 아무것도 바꾸지 않는다.
옮긴 뒤 비게 된 원래 폴더(controller·model·service·repository)는 지운다. --keep-empty를 주면 남긴다.
"""

from __future__ import annotations

import argparse
import ast
import io
import re
import shutil
import subprocess
import sys
import tokenize
from dataclasses import dataclass, field
from pathlib import Path

# 원래 폴더 위치 (기능 폴더 기준)
SOURCE_DIRS: dict[str, tuple[str, ...]] = {
    "controller": ("controller", "controllers", "adapter/controller", "adapter/controllers"),
    "model": ("model", "models", "domain/model", "domain/models"),
    "service": ("service", "services", "use_cases/service", "use_cases/services"),
    "repository": ("repository", "repositories", "adapter/repository"),
}

ROUTER_DIR = "adapter/inbound/api/v1/router"
SCHEMA_DIR = "adapter/inbound/api/v1/schema"
ENTITY_DIR = "domain/entities"
INTERACTOR_DIR = "use_cases/interactors"
REPOSITORY_DIR = "adapter/outbound/repositories"
# service 폴더 안 파일 중 도메인 규칙으로 보내는 것 (seoul 패턴)
DOMAIN_SUFFIXES = {"_handler": "domain/handler", "_strategy": "domain/strategy", "_builder": "domain/builder"}

# 폴더 -> (원래 파일 끝, 새 파일 끝). 새 끝은 폴더 이름(복수)의 단수형이다.
RENAMES: dict[str, tuple[str, str]] = {
    ENTITY_DIR: ("_model", "_entity"),
    INTERACTOR_DIR: ("_service", "_interactor"),
}

SKIPPED_DIRS = {".git", ".venv", "venv", "__pycache__", "node_modules", "data"}
NO_INIT_DIRS = {"data", "controller", "__pycache__"}
FROM_PATTERN = re.compile(r"from\s+(\.*\s*[\w.]*)\s+import")


@dataclass
class Plan:
    moves: dict[Path, Path] = field(default_factory=dict)         # 원래 파일 -> 새 파일
    contents: dict[Path, str] = field(default_factory=dict)       # 바꿀 파일(원래 경로) -> 새 내용
    import_edits: dict[Path, int] = field(default_factory=dict)   # 원래 경로 -> 고친 import 수
    new_dirs: list[Path] = field(default_factory=list)
    new_inits: list[Path] = field(default_factory=list)
    leftovers: list[Path] = field(default_factory=list)           # 옮긴 뒤 비는 원래 폴더
    class_renames: dict[Path, tuple[str, str]] = field(default_factory=dict)  # 원래 경로 -> (원래 클래스, 새 클래스)
    class_edits: dict[Path, int] = field(default_factory=dict)  # 원래 경로 -> 클래스 이름을 고친 곳 수
    replaced: list[Path] = field(default_factory=list)  # 내용을 채울 빈 파일(기본 코드만 있음)
    warnings: list[str] = field(default_factory=list)
    conflicts: list[str] = field(default_factory=list)


def is_link(path: Path) -> bool:
    is_junction = getattr(path, "is_junction", None)
    return path.is_symlink() or bool(is_junction and is_junction())


def project_root() -> Path:
    for candidate in Path(__file__).resolve().parents:
        if (candidate / ".git").exists():
            return candidate
    raise ValueError("프로젝트 최상위 폴더(.git)를 찾지 못했습니다. --root로 지정하세요.")


def resolve_target(root: Path, target: str) -> tuple[Path, Path]:
    backend = (root / "backend").resolve(strict=True)
    raw = Path(target)
    # "/backend/spokes/abc"처럼 앞에 /를 붙여도 프로젝트 기준 경로로 본다.
    # Git Bash는 이것을 "C:/Program Files/Git/backend/..."로 바꾸므로 backend부터 다시 읽는다.
    if not (raw.is_absolute() and raw.exists()):
        parts = raw.parts
        if "backend" in parts and not raw.is_relative_to(root):
            parts = parts[parts.index("backend"):]
            raw = root.joinpath(*parts)
        else:
            raw = root / target.lstrip("/\\")
    if not raw.is_dir():
        raise ValueError(f"기능 폴더가 없습니다: {target}")
    if is_link(raw):
        raise ValueError(f"링크 폴더는 쓸 수 없습니다: {target}")
    resolved = raw.resolve(strict=True)
    if resolved == backend or not resolved.is_relative_to(backend):
        raise ValueError(f"기능 폴더는 backend 안에 있어야 합니다: {target}")
    if NO_INIT_DIRS.intersection(resolved.relative_to(backend).parts):
        raise ValueError(f"data·controller 폴더 안은 대상이 될 수 없습니다: {target}")
    return resolved, backend


# ---------- 어디로 옮길지 ----------

PLACEHOLDER = re.compile(r"class (\w+):\s*def __init__\(self\):\s*pass\s*")


def placeholder_class(path: Path) -> str | None:
    """비어 있거나 기본 코드(class와 pass만 있는 __init__)뿐인 파일이면 그 클래스명("" = 빈 파일), 아니면 None."""
    if not path.is_file() or is_link(path):
        return None
    text = path.read_text(encoding="utf-8").strip()
    if not text:
        return ""
    match = PLACEHOLDER.fullmatch(text)
    return match.group(1) if match else None


def is_placeholder(path: Path) -> bool:
    return placeholder_class(path) is not None


def pydantic_count(path: Path) -> tuple[int, int]:
    """(Pydantic 모델 수, 전체 클래스 수). 같은 파일의 Pydantic 클래스를 상속해도 Pydantic으로 본다."""
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    classes = [node for node in tree.body if isinstance(node, ast.ClassDef)]
    pydantic = {"BaseModel"}
    for node in classes:
        bases = {b.id if isinstance(b, ast.Name) else b.attr if isinstance(b, ast.Attribute) else "" for b in node.bases}
        if bases & pydantic:
            pydantic.add(node.name)
    return len(pydantic) - 1, len(classes)


def is_pydantic_only(path: Path) -> bool:
    """파일의 클래스가 모두 Pydantic 모델(BaseModel 상속)이면 True."""
    count, total = pydantic_count(path)
    return total > 0 and count == total


def destination(kind: str, path: Path) -> str:
    """기능 폴더 기준 새 경로."""
    if kind == "controller":
        stem = path.stem.removesuffix("_controller")
        return f"{ROUTER_DIR}/{stem}_router.py" if stem != path.stem else f"{ROUTER_DIR}/{path.name}"
    if kind == "model":
        return f"{SCHEMA_DIR if is_pydantic_only(path) else ENTITY_DIR}/{path.name}"
    if kind == "service":
        for suffix, folder in DOMAIN_SUFFIXES.items():
            if path.stem.endswith(suffix):
                return f"{folder}/{path.name}"
        return f"{INTERACTOR_DIR}/{path.name}"
    return f"{REPOSITORY_DIR}/{path.name}"


def find_moves(target: Path, plan: Plan) -> None:
    for kind, folders in SOURCE_DIRS.items():
        for folder in folders:
            source_dir = target / folder
            if not source_dir.is_dir() or is_link(source_dir):
                continue
            plan.leftovers.append(source_dir)
            for path in sorted(source_dir.iterdir()):
                if path.name in {"__init__.py", "__pycache__"}:
                    continue
                if path.is_dir() or path.suffix != ".py":
                    plan.warnings.append(f"옮기지 않음 (파이썬 파일이 아님): {path}")
                    continue
                if path.stat().st_size == 0:
                    plan.warnings.append(f"옮기지 않음 (빈 파일): {path}")
                    continue
                new = target / destination(kind, path)
                if kind == "model":
                    count, total = pydantic_count(path)
                    if 0 < count < total:
                        plan.warnings.append(
                            f"Pydantic 모델 {count}개와 다른 클래스 {total - count}개가 섞여 있어 entities로 옮김. "
                            f"요청·응답 모델은 schema로 나누는 것을 검토: {path}"
                        )
                if new in plan.moves.values():
                    plan.conflicts.append(f"두 파일이 같은 곳으로 옮겨집니다: {new}")
                elif new.exists() and not is_placeholder(new):
                    plan.conflicts.append(f"옮길 자리에 내용이 있는 파일이 이미 있습니다: {new}")
                plan.moves[path] = new


def pascal(suffix: str) -> str:
    return "".join(word[:1].upper() + word[1:] for word in suffix.split("_"))


def find_renames(target: Path, plan: Plan) -> None:
    """entities의 *_model.py와 interactors의 *_service.py를 폴더 단수형 끝으로 바꾼다. 이번에 옮길 파일도 포함한다."""
    finals: dict[Path, Path] = {}  # 원래 경로 -> 마지막 경로
    for folder in RENAMES:
        directory = target / folder
        if directory.is_dir():
            for path in sorted(directory.glob("*.py")):
                if path.is_file() and path not in plan.moves:
                    finals[path] = path
    for old, new in plan.moves.items():
        finals[old] = new
    taken = set(plan.moves.values())
    for old, final in finals.items():
        folder = final.parent.relative_to(target).as_posix()
        if folder not in RENAMES:
            continue
        old_suffix, new_suffix = RENAMES[folder]
        if not final.stem.endswith(old_suffix):
            continue
        new = final.with_name(final.stem.removesuffix(old_suffix) + new_suffix + ".py")
        if new in taken or (new.exists() and new not in plan.moves and not is_placeholder(new)):
            plan.warnings.append(f"이름 바꾸기 건너뜀 (내용이 있는 같은 이름의 파일이 이미 있음): {final.name} -> {new}")
            continue
        taken.discard(final)
        taken.add(new)
        plan.moves[old] = new
        # 파일명과 짝인 클래스 (대소문자·밑줄 무시: cctv_service.py -> CCTVService)
        tree = ast.parse(old.read_text(encoding="utf-8"), filename=str(old))
        names = {node.name for node in tree.body if isinstance(node, ast.ClassDef)}
        key = final.stem.replace("_", "").lower()
        old_word, new_word = pascal(old_suffix), pascal(new_suffix)
        for name in sorted(names):
            if name.lower() == key and name.lower().endswith(old_word.lower()):
                new_name = name[: -len(old_word)] + new_word
                if new_name in names:
                    plan.warnings.append(f"클래스 이름 바꾸기 건너뜀 ({new_name}이(가) 이미 있음): {old}")
                else:
                    plan.class_renames[old] = (name, new_name)


def imported_names(path: Path, backend: Path, tree: ast.AST) -> list[tuple[str, list[str]]]:
    """파일의 from … import …를 (backend 기준 절대 모듈, 가져온 이름들)로 돌려준다."""
    package = package_parts(path, backend)
    result = []
    for node in ast.walk(tree):
        if not isinstance(node, ast.ImportFrom):
            continue
        if node.level:
            base = package[: len(package) - (node.level - 1)] if node.level > 1 else package
            module = ".".join(base + (node.module.split(".") if node.module else []))
        else:
            module = (node.module or "").removeprefix("backend.")
        result.append((module, [alias.name for alias in node.names]))
    return result


def rename_tokens(text: str, renames: dict[str, str]) -> tuple[str, int]:
    """이름 토큰과 문자열·주석 안의 이름(list["CctvModel"], docstring, 주석)을 바꾼다."""
    # 한글이 바로 붙어도(TitanicModel의) 찾도록 영문·숫자·밑줄만 경계로 본다.
    pattern = re.compile(r"(?<![A-Za-z0-9_])(" + "|".join(map(re.escape, renames)) + r")(?![A-Za-z0-9_])")
    offsets = [0]
    for line in text.splitlines(keepends=True):
        offsets.append(offsets[-1] + len(line))
    edits = []
    for token in tokenize.generate_tokens(io.StringIO(text).readline):
        start = offsets[token.start[0] - 1] + token.start[1]
        end = offsets[token.end[0] - 1] + token.end[1]
        if token.type == tokenize.NAME and token.string in renames:
            edits.append((start, end, renames[token.string]))
        elif token.type in (tokenize.STRING, tokenize.COMMENT) and pattern.search(token.string):
            edits.append((start, end, pattern.sub(lambda m: renames[m.group(1)], token.string)))
    for start, end, new in sorted(edits, reverse=True):
        text = text[:start] + new + text[end:]
    return text, len(edits)


def rewrite_classes(backend: Path, plan: Plan) -> None:
    """이름이 바뀐 클래스를 정의한 파일과 그 클래스를 import한 파일에서 고친다."""
    if not plan.class_renames:
        return
    by_module = {
        ".".join(module_parts(old, backend)): names for old, names in plan.class_renames.items()
    }
    for path in python_files(backend):
        renames: dict[str, str] = {}
        if path in plan.class_renames:
            old_name, new_name = plan.class_renames[path]
            renames[old_name] = new_name
        try:
            tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
        except SyntaxError:
            continue
        for module, names in imported_names(path, backend, tree):
            if module in by_module and by_module[module][0] in names:
                renames[by_module[module][0]] = by_module[module][1]
        if not renames:
            continue
        text, count = rename_tokens(plan.contents.get(path, path.read_text(encoding="utf-8")), renames)
        if count:
            plan.contents[path] = text
            plan.class_edits[path] = count


# ---------- import 고치기 ----------

def module_parts(path: Path, backend: Path) -> list[str]:
    parts = list(path.relative_to(backend).with_suffix("").parts)
    return parts[:-1] if parts[-1] == "__init__" else parts


def package_parts(path: Path, backend: Path) -> list[str]:
    parts = module_parts(path, backend)
    return parts if path.name == "__init__.py" else parts[:-1]


def relative_module(from_package: list[str], to_module: list[str]) -> str:
    common = 0
    while common < min(len(from_package), len(to_module)) and from_package[common] == to_module[common]:
        common += 1
    return "." * (len(from_package) - common + 1) + ".".join(to_module[common:])


def byte_col_to_index(line: str, col: int) -> int:
    return len(line.encode("utf-8")[:col].decode("utf-8", errors="ignore"))


def rewrite_imports(path: Path, backend: Path, module_map: dict[str, str], plan: Plan) -> None:
    source = path.read_text(encoding="utf-8")
    try:
        tree = ast.parse(source, filename=str(path))
    except SyntaxError as error:
        if path in plan.moves:
            plan.conflicts.append(f"문법 오류로 import를 고칠 수 없습니다: {path} ({error})")
        return
    moved = path in plan.moves
    old_package = package_parts(path, backend)
    new_package = package_parts(plan.moves.get(path, path), backend)
    lines = source.splitlines(keepends=True)
    offsets = [0]
    for line in lines:
        offsets.append(offsets[-1] + len(line))
    edits: list[tuple[int, int, str]] = []

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                name = alias.name.removeprefix("backend.")
                if name in module_map:
                    plan.warnings.append(f"수동 확인 필요 (import 문): {path}:{node.lineno} import {alias.name}")
            continue
        if not isinstance(node, ast.ImportFrom):
            continue
        if node.level:
            base = old_package[: len(old_package) - (node.level - 1)] if node.level > 1 else old_package
            absolute = base + (node.module.split(".") if node.module else [])
            prefix = ""
        else:
            absolute = (node.module or "").split(".")
            prefix = "backend." if absolute[0] == "backend" else ""
            absolute = absolute[1:] if prefix else absolute
        old_name = ".".join(absolute)
        new_name = module_map.get(old_name, old_name)
        for alias in node.names:
            if f"{old_name}.{alias.name}" in module_map:
                plan.warnings.append(
                    f"수동 확인 필요 (패키지에서 모듈 import): {path}:{node.lineno} from {node.module or '.'} import {alias.name}"
                )
        if node.level:
            if not moved and new_name == old_name:
                continue
            text = relative_module(new_package, new_name.split("."))
        else:
            if new_name == old_name:
                continue
            text = prefix + new_name
        line = lines[node.lineno - 1]
        start = offsets[node.lineno - 1] + byte_col_to_index(line, node.col_offset)
        match = FROM_PATTERN.match(source, start)
        if not match:
            plan.warnings.append(f"수동 확인 필요 (import 형식): {path}:{node.lineno}")
            continue
        if match.group(1).replace(" ", "") != text:
            edits.append((match.start(1), match.end(1), text))

    # 폴더 깊이가 같으면 Path(__file__).parent… 경로도 그대로 맞다.
    if moved and "__file__" in source and len(new_package) != len(old_package):
        plan.warnings.append(f"수동 확인 필요 (__file__ 기준 경로가 바뀜): {plan.moves[path]}")
    if edits:
        for start, end, text in sorted(edits, reverse=True):
            source = source[:start] + text + source[end:]
        plan.contents[path] = source
        plan.import_edits[path] = len(edits)


def python_files(backend: Path) -> list[Path]:
    return [
        path
        for path in backend.rglob("*.py")
        if path.is_file() and not SKIPPED_DIRS.intersection(path.relative_to(backend).parts[:-1])
    ]


def build_plan(target: Path, backend: Path) -> Plan:
    plan = Plan()
    find_moves(target, plan)
    find_renames(target, plan)
    module_map = {
        ".".join(module_parts(old, backend)): ".".join(module_parts(new, backend))
        for old, new in plan.moves.items()
    }
    for path in python_files(backend):
        rewrite_imports(path, backend, module_map, plan)
    rewrite_classes(backend, plan)

    # 채울 빈 파일: 옮길 자리에 있고, 그 자신은 옮기지 않는 파일
    plan.replaced = [new for new in plan.moves.values() if new.exists() and new not in plan.moves]
    for stub in plan.replaced:
        name = placeholder_class(stub)
        stub_module = ".".join(module_parts(stub, backend))
        for path in python_files(backend):
            if path == stub:
                continue
            try:
                tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
            except SyntaxError:
                continue
            for module, names in imported_names(path, backend, tree):
                if module == stub_module or (module == stub_module.rsplit(".", 1)[0] and stub.stem in names):
                    plan.conflicts.append(f"덮어쓸 빈 파일({name or '빈 파일'})을 다른 파일이 import합니다: {path}")

    # 새 폴더와 __init__.py (backend부터 새 파일의 폴더까지)
    for new in plan.moves.values():
        current = backend
        for part in new.parent.relative_to(backend).parts:
            current = current / part
            if not current.exists() and current not in plan.new_dirs:
                plan.new_dirs.append(current)
            init = current / "__init__.py"
            if current.name not in NO_INIT_DIRS and not init.exists() and init not in plan.new_inits:
                plan.new_inits.append(init)
    for path in plan.new_dirs + plan.new_inits + list(plan.moves.values()):
        if is_link(path):
            plan.conflicts.append(f"링크는 쓸 수 없습니다: {path}")
    return plan


# ---------- 실행 ----------

def removable(folder: Path, moving: set[Path] = frozenset()) -> bool:
    """__init__.py(비어 있음)와 __pycache__만 남은 폴더인지. moving에 든 파일은 옮겨질 것으로 본다."""
    for child in folder.iterdir():
        if child in moving:
            continue
        if child.name == "__pycache__":
            continue
        if child.name == "__init__.py" and child.stat().st_size == 0:
            continue
        return False
    return True


def apply(plan: Plan) -> None:
    for folder in plan.new_dirs:
        folder.mkdir(exist_ok=True)
    for init in plan.new_inits:
        with init.open("x", encoding="utf-8", newline="\n"):
            pass
    for old, text in plan.contents.items():
        if old not in plan.moves:
            old.write_text(text, encoding="utf-8", newline="\n")
    for stub in plan.replaced:
        # 다시 확인: 그사이 내용이 생겼으면 지우지 않는다.
        if not is_placeholder(stub):
            raise ValueError(f"빈 파일에 내용이 생겼습니다. 다시 실행하세요: {stub}")
        stub.unlink()
    for old, new in plan.moves.items():
        text = plan.contents.get(old, old.read_text(encoding="utf-8"))
        with new.open("x", encoding="utf-8", newline="\n") as handle:
            handle.write(text)
        old.unlink()


def check_imports(backend: Path, modules: list[str]) -> list[tuple[str, str]]:
    """옮긴 모듈을 backend에서 하나씩 import해 본다."""
    code = (
        "import importlib, sys\n"
        "for name in sys.argv[1:]:\n"
        "    try:\n"
        "        importlib.import_module(name); print('OK', name)\n"
        "    except Exception as e:\n"
        "        print('FAIL', name, type(e).__name__ + ':', str(e).splitlines()[0] if str(e) else '')\n"
    )
    result = subprocess.run(
        [sys.executable, "-c", code, *modules], cwd=backend, capture_output=True, text=True, encoding="utf-8"
    )
    rows = []
    for line in result.stdout.splitlines():
        status, _, rest = line.partition(" ")
        rows.append((status, rest))
    return rows


def main() -> int:
    # 파이프로 넘겨도 한글이 깨지지 않게 UTF-8로 출력한다.
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("target", help="기능 폴더 경로 (예: backend/spokes/abc)")
    parser.add_argument("--dry-run", action="store_true", help="바꾸지 않고 계획만 보여 준다")
    parser.add_argument("--keep-empty", action="store_true", help="비게 된 원래 폴더(controller·model·service·repository)를 지우지 않는다")
    parser.add_argument("--no-check", action="store_true", help="옮긴 모듈 import 확인을 건너뛴다")
    parser.add_argument("--root", type=Path, help="프로젝트 최상위 폴더 (테스트용, 생략 가능)")
    args = parser.parse_args()
    try:
        root = (args.root if args.root is not None else project_root()).resolve(strict=True)
        target, backend = resolve_target(root, args.target)
        plan = build_plan(target, backend)
        rel = lambda p: p.relative_to(root).as_posix()  # noqa: E731

        print(f"대상: {rel(target)}{' (미리 보기)' if args.dry_run else ''}")
        for old, new in plan.moves.items():
            label = "이름" if old.parent == new.parent else "이동"
            print(f"{label}  {rel(old)} -> {rel(new)}")
        for stub in plan.replaced:
            print(f"대체  {rel(stub)} (빈 파일 -> 옮겨 오는 내용으로 바꿈)")
        for old, (old_name, new_name) in plan.class_renames.items():
            print(f"클래스  {old_name} -> {new_name}")
        for old in plan.contents:
            if old not in plan.moves:
                parts = []
                if old in plan.import_edits:
                    parts.append(f"import {plan.import_edits[old]}곳")
                if old in plan.class_edits:
                    parts.append(f"클래스 이름 {plan.class_edits[old]}곳")
                print(f"수정  {rel(old)} ({', '.join(parts)})")
        for init in plan.new_inits:
            print(f"생성  {rel(init)}")
        for warning in plan.warnings:
            print(f"주의  {warning.replace(str(root) + chr(92), '').replace(chr(92), '/')}")
        if plan.conflicts:
            for conflict in plan.conflicts:
                print(f"충돌  {conflict.replace(str(root) + chr(92), '').replace(chr(92), '/')}", file=sys.stderr)
            print("충돌이 있어 아무것도 바꾸지 않았습니다.", file=sys.stderr)
            return 1
        if args.dry_run:
            for folder in plan.leftovers:
                if not args.keep_empty and removable(folder, set(plan.moves)):
                    print(f"삭제 예정  {rel(folder)}")
            print(f"미리 보기: 이동 {len(plan.moves)}, 수정 {len(plan.contents) - len(set(plan.contents) & set(plan.moves))}, 생성 {len(plan.new_inits)}")
            return 0

        apply(plan)
        removed = []
        if not args.keep_empty:
            for folder in plan.leftovers:
                if folder.is_dir() and removable(folder):
                    shutil.rmtree(folder)
                    removed.append(folder)
                    print(f"삭제  {rel(folder)}")
        for folder in plan.leftovers:
            if folder not in removed and folder.is_dir():
                print(f"남음  {rel(folder)}{' (비었음, --keep-empty로 남김)' if removable(folder) else ''}")

        failed = 0
        if plan.moves and not args.no_check:
            modules = [".".join(module_parts(new, backend)) for new in plan.moves.values()]
            for status, rest in check_imports(backend, modules):
                print(f"확인  {status} {rest}")
                failed += status != "OK"
        edited = len(set(plan.contents) - set(plan.moves))
        print(f"완료: 이동 {len(plan.moves)}, 수정 {edited}, 생성 {len(plan.new_inits)}, 삭제 {len(removed)}, import 실패 {failed}")
        return 0
    except (ValueError, OSError, SyntaxError) as error:
        print(f"오류: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
