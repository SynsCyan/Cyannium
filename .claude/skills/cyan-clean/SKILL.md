---
name: cyan-clean
description: "titanic·seoul·persona 패턴으로 기능 폴더 안에 헥사고날 + 클린 + DDD 구조의 폴더와 기본 클래스 파일을 만드는 명령어"
argument-hint: "<기능 폴더 경로> (예: backend/spokes/abc)"
disable-model-invocation: true
---

```
python .claude/skills/cyan-clean/scripts/scaffold.py $ARGUMENTS
```

## 만들어지는 구조 (`/cyan-clean backend/spokes/abc`)

```
backend/spokes/abc/
├── adapter/                         바깥 세계와 연결 (헥사고날)
│   ├── inbound/                     들어오는 쪽
│   │   ├── agent/
│   │   │   ├── abc_agent_controller.py      클래스 없음 (컨트롤러)
│   │   │   ├── abc_agent_presenter.py       AbcAgentPresenter
│   │   │   └── abc_intent_keywords.py       AbcIntentKeywords
│   │   └── api/v1/
│   │       ├── presenter/abc_presenter.py   AbcPresenter
│   │       ├── router/abc_router.py         AbcRouter
│   │       ├── schema/abc_schema.py         AbcSchema
│   │       └── view_model/abc_view_model.py AbcViewModel
│   └── outbound/                    나가는 쪽 (DB)
│       ├── mappers/abc_mapper.py            AbcMapper
│       ├── orm/abc_orm.py                   AbcOrm
│       └── repositories/supabase_abc_repository.py  SupabaseAbcRepository
├── domain/                          업무 규칙 (DDD)
│   ├── constants/
│   ├── entities/abc_entity.py               AbcEntity
│   └── vos/
└── use_cases/                       응용 규칙 (클린)
    ├── dtos/abc_dto.py                      AbcDto
    ├── interactors/abc_interactor.py        AbcInteractor
    └── ports/
        ├── abc_input_port.py                AbcInputPort
        ├── abc_output_port.py               AbcOutputPort
        └── abc_repository_port.py           AbcRepositoryPort
```

- 모든 패키지 폴더에 빈 `__init__.py`를 만든다. `backend`부터 기능 폴더까지의 상위 폴더(`backend/spokes` 등)에도 만든다.
- `data` 폴더는 만들지 않는다. 데이터 파일이 필요한 기능에만 직접 추가하고, 그때도 `__init__.py`는 넣지 않는다.
- `controller` 폴더에는 `__init__.py`를 넣지 않는다.
- 클래스가 있는 파일의 기본 내용:

  ```python
  class AbcDto:

      def __init__(self):
          pass
  ```

## 필수 규칙 (MUST)

### 실행 전
- 명령어는 프로젝트 최상위 폴더에서 실행한다.
- 경로가 없으면 멈추고 사용자에게 묻는다.
- 기능 폴더가 없으면 스크립트가 만든다. 중간 폴더(`backend/spokes/<그룹>` 등)가 없어도 함께 만든다.
- 기능 폴더는 `backend` 안에 있어야 하고, 이름은 영어 소문자 snake_case여야 한다.

### 생성
- 폴더와 파일은 스크립트로 만든다. 직접 손으로 만들지 않는다.
- 이미 내용이 있는 파일은 건너뛴다. 덮어쓰거나 삭제하지 않는다.
- 이미 있는 빈 `.py` 파일에는 기본 클래스를 넣는다.
- 이미 있는 파일의 클래스명은 바꾸지 않는다.

### 코드 작성
- 기본 코드(클래스와 `pass`만 있는 `__init__`)까지만 만든다.
- 필드, 메서드, import, 상속은 사용자가 승인한 뒤에만 작성한다 (`.claude/rules/naming-convention.md`).
- `domain/strategy`, `domain/handler`, `domain/builder`, `use_cases/service`처럼 기능마다 다른 폴더는 필요할 때 사용자와 정해서 추가한다.

### 결과 보고
- 스크립트 출력의 생성·채움·유지 개수와 기능 폴더 경로를 짧게 알려 준다.
