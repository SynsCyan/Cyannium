"""backend의 빈 파이썬 파일(이미 있던 파일과 새 파일)에 기본 클래스를 넣고, 그 폴더에 __init__.py를 만든다.

규칙은 .claude/rules/naming-convention.md에 있다.
"""
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BACKEND = ROOT / "backend"
INTERVAL = 0.3


def class_name(path: Path) -> str | None:
    """만들 클래스명. 클래스를 만들지 않는 파일이면 None."""
    if path.name == "__init__.py" or path.stem.endswith("_controller"):
        return None
    name = "".join(word[:1].upper() + word[1:] for word in path.stem.split("_"))
    return name if name.isidentifier() else None


def add_init(folder: Path) -> None:
    """파이썬 파일이 있는 폴더에 빈 __init__.py를 만든다. 데이터 폴더와 컨트롤러 폴더는 제외한다."""
    if {"data", "__pycache__"} & set(folder.relative_to(BACKEND).parts):
        return
    if folder.name == "controller":
        return
    init = folder / "__init__.py"
    if not init.exists():
        init.touch()
        print(f"{init.relative_to(ROOT)} 생성", flush=True)


def fill(path: Path) -> None:
    name = class_name(path)
    if name is None or path.stat().st_size:
        return
    # 다른 프로그램이 내용을 쓰는 중일 수 있으니 잠시 뒤에도 비어 있을 때만 쓴다.
    time.sleep(0.1)
    if path.stat().st_size:
        return
    path.write_text(
        f"class {name}:\n\n    def __init__(self):\n        pass\n",
        encoding="utf-8",
        newline="\n",
    )
    print(f"{path.relative_to(ROOT)} -> {name}", flush=True)


def main() -> None:
    # 처음에는 비워 두어, 이미 있던 빈 파일도 첫 확인 때 채운다.
    known: set[Path] = set()
    print("새 파일을 기다리는 중입니다.", flush=True)
    while True:
        time.sleep(INTERVAL)
        try:
            current = set(BACKEND.rglob("*.py"))
        except OSError:
            continue
        for path in current - known:
            # 방금 지운 __init__.py를 되살리지 않도록 새로 생긴 파일에만 반응한다.
            try:
                if path.name != "__init__.py":
                    add_init(path.parent)
                fill(path)
            except OSError as error:
                print(f"{path.name}: 처리하지 못했습니다. ({error})", flush=True)
        known = current


if __name__ == "__main__":
    main()
