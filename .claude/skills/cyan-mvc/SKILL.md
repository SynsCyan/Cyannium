---
name: cyan-mvc
description: "saju 구조를 템플릿으로 새 도메인의 MVC 폴더(controller·data·model·service)를 backend 안에 만드는 명령어"
argument-hint: "<도메인> [--standalone]"
disable-model-invocation: true
---

```
python .claude/skills/cyan-mvc/scripts/create_mvc.py $ARGUMENTS
```

## 만들어지는 구조

```
backend/<도메인>/
├── controller/<도메인>_controller.py   요청을 받아 service를 호출한다
├── data/.gitkeep                       데이터 파일을 두는 폴더
├── model/__init__.py
├── model/<도메인>_model.py             요청·응답 형식(Pydantic)
├── service/__init__.py
├── service/<도메인>_service.py         실제 로직
├── main.py                             독립 서버에만 생성
├── requirements.txt                    독립 서버에만 생성
└── .vercelignore                       독립 서버에만 생성
```

| 명령 | 위치 | 용도 |
|---|---|---|
| `/cyan-mvc cctv` | `backend/cctv/` | 기존 `backend` 서버에 추가하는 도메인 (기본값) |
| `/cyan-mvc cctv --standalone` | `cctv/` | `saju`처럼 따로 실행하고 배포하는 서버 |

## 필수 규칙 (MUST)

### 실행 전
- 명령어는 프로젝트 최상위 폴더에서 실행한다.
- 도메인 이름이 없으면 멈추고 사용자에게 묻는다. 한글로 받으면 영어 소문자 snake_case 이름을 제안하고 확인을 받는다.
- 기본 위치는 `backend/<도메인>`이다. `--standalone`은 사용자가 독립 서버를 요청했을 때만 쓴다.

### 생성
- 폴더와 파일은 스크립트로 만든다. 직접 손으로 만들지 않는다.
- 이미 있는 파일은 스크립트가 건너뛴다. 덮어쓰거나 삭제하지 않는다.
- `saju/.env`는 열거나 복사하지 않는다. 새 도메인에 환경변수가 필요하면 필요한 이름만 알려 준다.

### 라우터 등록 (독립 서버가 아닐 때)
- `backend/main.py`에 아래 두 줄을 기존 import와 `include_router` 옆에 추가한다. 이미 있으면 다시 추가하지 않는다.

  ```python
  from <도메인>.controller.<도메인>_controller import router as <도메인>_router
  app.include_router(<도메인>_router)
  ```

- 같은 주소(`/<도메인>`)를 쓰는 라우터가 이미 있으면 멈추고 사용자에게 알린다.

### 코드 작성
- 사용자가 기능까지 요청했으면 생성된 파일에 이어서 작성한다. 요청하지 않은 기능은 넣지 않는다.
- controller에는 라우터 함수만 둔다. `class`는 쓰지 않고, 요청·응답 형식은 `model`에 둔다.
- 로직은 `service`에 둔다. controller는 `service`를 호출하고 오류를 `HTTPException`으로 바꾸는 일만 한다.
- 독립 서버는 `from service.…`처럼 절대 import를, `backend` 도메인은 `from ..service.…`처럼 상대 import를 쓴다.
- 데이터 파일은 `<도메인>/data` 폴더에 둔다.

### 확인
- 만든 폴더의 서버 위치(독립 서버는 `<도메인>`, 그 외는 `backend`)에서 아래를 실행해 import 오류가 없는지 확인한다.

  ```
  python -c "from main import app; print(app.url_path_for('get_<도메인>'))"
  ```

### 결과 보고
- 만든 파일, 건너뛴 파일, 접속 주소(`/<도메인>`)를 짧게 알려 준다.
- 독립 서버면 실행 명령도 알려 준다. 8080은 `backend`가 쓰므로 8081을 쓴다.

  ```
  cd <도메인>
  python -m uvicorn main:app --host 127.0.0.1 --port 8081 --reload
  ```
