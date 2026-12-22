---
name: cyan-refactoring
description: "MVC 구조(controller·model·service·repository)의 기능 폴더를 titanic·seoul 패턴의 헥사고날 + 클린 + DDD 구조로 옮기고 import를 고치는 명령어"
argument-hint: "<기능 폴더 경로> (예: backend/spokes/abc)"
disable-model-invocation: true
---

## 실행 순서

1. 미리 보기로 계획을 확인한다. 아무것도 바꾸지 않는다.

   ```
   python .claude/skills/cyan-refactoring/scripts/scaffold.py $ARGUMENTS --dry-run
   ```

2. `충돌`이 없으면 바로 적용한다. 충돌이 있으면 멈추고 사용자에게 알린다.

   ```
   python .claude/skills/cyan-refactoring/scripts/scaffold.py $ARGUMENTS
   ```

   - 옮긴 뒤 빈 상태로 남은 원래 `controller`·`model`·`service`·`repository` 폴더(빈 `__init__.py`와 `__pycache__`만 있는 폴더)는 스크립트가 지운다. 사용자가 이 명령어로 미리 승인한 삭제다.
   - 옮길 파일이 없어도 빈 원래 폴더는 지운다.
   - 파일이 하나라도 남은 폴더는 지우지 않고 `남음`으로 보여 준다.
   - 사용자가 남기라고 하면 `--keep-empty`를 붙인다.

## 옮기는 규칙 (titanic·seoul 패턴)

| 원래 위치 | 새 위치 | 근거 |
|---|---|---|
| `controller/<x>_controller.py` | `adapter/inbound/api/v1/router/<x>_router.py` | titanic·seoul 라우터 |
| `model/*.py` (클래스가 모두 Pydantic) | `adapter/inbound/api/v1/schema/` | titanic 요청·응답 스키마 |
| `model/*.py` (그 밖의 모델) | `domain/entities/` | titanic·seoul 엔티티 |
| `service/*_handler.py`, `*_strategy.py`, `*_builder.py` | `domain/handler`, `domain/strategy`, `domain/builder` | seoul 도메인 규칙 |
| `service/*.py` (그 밖) | `use_cases/interactors/` | titanic 인터랙터 |
| `repository/*.py` | `adapter/outbound/repositories/` | titanic·seoul 저장소 |

- 원래 위치는 기능 폴더 바로 아래(`controller/`)와 계층 폴더 아래(`adapter/controller/`, `domain/model/`, `use_cases/service/`)를 모두 찾는다. 복수형(`models`, `services` 등)도 찾는다.
- 컨트롤러는 클래스가 없어 파일명만 `_router`로 바꾼다. 다른 파일은 파일명을 그대로 둔다. 클래스명과 파일명이 맞게 유지된다.
- 새 폴더에는 빈 `__init__.py`를 만든다. `backend`부터 기능 폴더까지의 상위 폴더에도 만든다. `data`와 `controller` 폴더에는 넣지 않는다.

## 이름 바꾸기 (폴더 이름의 단수형으로)

옮긴 파일과 원래 그 폴더에 있던 파일 모두에 적용한다.

| 폴더 | 파일 | 클래스 |
|---|---|---|
| `domain/entities/` | `cctv_model.py` → `cctv_entity.py` | `CctvModel` → `CctvEntity` |
| `use_cases/interactors/` | `feature_service.py` → `feature_interactor.py` | `FeatureService` → `FeatureInteractor` |

- 파일명과 짝인 클래스만 바꾼다. 대소문자와 밑줄은 무시하고 찾는다 (`cctv_service.py`의 `CCTVService` → `CCTVInteractor`). 앞부분(`CCTV`)은 그대로 둔다.
- 같은 파일의 다른 클래스(`map_service.py`의 `SimpleBaseMap` 등)는 바꾸지 않는다.

### 함께 고치는 코드
- 그 모듈을 가리키는 import 경로를 `backend` 전체에서 고친다.
- 바뀐 클래스를 정의한 파일과 그 클래스를 `from … import`로 가져온 파일에서 아래를 모두 고친다.
  - 코드 속 이름: `TitanicModel.from_row(...)`, 타입 주석 `passenger: TitanicModel`
  - 문자열 속 이름: 지연 주석 `list["CctvModel"]`, docstring
  - 주석 속 이름: `# TitanicModel의 encode_* 메소드`
- 변수명(`feature_service = FeatureService()`의 `feature_service`)은 바꾸지 않는다.
- `as`로 별칭을 붙여 가져온 곳은 import 줄만 바뀌고 별칭은 그대로다.
- 같은 이름의 클래스가 이미 파일 안에 있으면 클래스는 건너뛴다.

## 자리에 같은 이름의 파일이 이미 있을 때

옮기기와 이름 바꾸기 모두 같은 규칙을 따른다.

| 이미 있는 파일 | 처리 |
|---|---|
| 비어 있음, 또는 기본 코드(`class X:`와 `pass`만 있는 `__init__`)뿐 | 원래 파일 내용으로 바꾸고 원래 파일은 지운다 (`대체`로 표시). 사용자가 이 명령어로 미리 승인한 삭제다. |
| 내용이 있음 (옮기기) | `충돌`로 보고 아무것도 바꾸지 않는다 |
| 내용이 있음 (이름 바꾸기) | 그 파일만 건너뛰고 `주의`로 알린다 |

- 덮어쓸 빈 파일을 다른 파일이 import하고 있으면 `충돌`로 보고 아무것도 바꾸지 않는다.
- 지우기 바로 전에 빈 파일인지 한 번 더 확인한다. 그사이 내용이 생겼으면 멈춘다.

### 사용자에게 알릴 것
- Pydantic 클래스 이름이 바뀌면 API 문서(OpenAPI)의 스키마 이름도 바뀐다. 프론트엔드가 스키마 이름을 쓰면 확인하라고 알린다.
- `이름 바꾸기 건너뜀`이 나오면, 내용이 있는 기존 파일을 어떻게 할지(합치기, 그대로 두기) 사용자에게 묻는다.

## import 수정

- 옮긴 모듈을 가리키는 import를 `backend` 전체에서 고친다 (`backend/main.py` 포함).
- 옮긴 파일 안의 상대 import(`from ...domain…`)는 새 위치의 깊이에 맞게 고친다. 절대 import는 절대 import로 둔다.
- 적용 후 옮긴 모듈을 `backend`에서 하나씩 import해서 `확인 OK/FAIL`로 보여 준다.

## 필수 규칙 (MUST)

### 실행 전
- 명령어는 프로젝트 최상위 폴더에서 실행한다.
- 경로가 없으면 멈추고 사용자에게 묻는다. `/backend/spokes/abc`처럼 앞에 `/`가 있어도 프로젝트 기준 경로로 본다.
- 기능 폴더는 이미 있어야 하고 `backend` 안이어야 한다.

### 적용
- 폴더와 파일은 스크립트로 옮긴다. 직접 손으로 옮기지 않는다.
- 스크립트는 모두 검사한 뒤에만 바꾼다. 옮길 자리에 파일이 있거나 두 파일이 같은 곳으로 가면 아무것도 바꾸지 않는다.
- 충돌을 풀려고 파일을 지우거나 덮어쓰지 않는다. 사용자에게 알리고 정하게 한다.
- 빈 원래 폴더와 `대체`로 표시된 빈 파일 말고는 파일이나 폴더를 지우지 않는다.

### `주의` 항목 처리
- `__file__ 기준 경로가 바뀜`: `Path(__file__).parent…`로 만든 경로(예: `data` 폴더)가 파일 깊이가 바뀌어 틀어질 수 있다. 해당 줄을 보여 주고, 고칠지 사용자에게 묻는다.
- `Pydantic 모델과 다른 클래스가 섞여 있음`: 파일을 나누지 않고 `domain/entities`로 옮긴다. 요청·응답 모델을 `schema`로 나눌지 사용자에게 제안한다.
- `수동 확인 필요 (import …)`: 스크립트가 고치지 못한 import다. 위치를 보여 주고 고칠지 묻는다.

### 코드 작성
- 이 명령어는 파일을 옮기고, 위의 이름 바꾸기와 import·클래스 이름 수정만 한다. 그 밖의 클래스 이름, 함수, 로직은 바꾸지 않는다.
- service를 port(ABC)와 interactor로 나누거나 DTO·presenter를 만드는 일은 사용자가 승인한 뒤에만 한다 (`.claude/rules/naming-convention.md`).

### 결과 보고
- 이동·이름 바꾸기·대체·수정·생성·삭제 개수와 바뀐 클래스 이름, 지운 폴더, import 확인 결과, `주의` 항목을 짧게 알려 준다.
- 되돌려야 하면 git으로 되돌릴 수 있다고 알려 준다.
