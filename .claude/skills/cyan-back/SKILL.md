---
name: cyan-back
description: "백엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd backend
conda init powershell
& "$(conda info --base)\shell\condabin\conda-hook.ps1"
conda activate venv
conda env list
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8080 --reload
```

## 필수 규칙 (MUST)

### 실행 환경
- 모든 명령어는 Windows PowerShell 기준으로 실행한다.
- 명령어는 프로젝트 최상위 폴더에서 시작한다. `backend` 폴더가 없으면 멈추고 사용자에게 알린다.

### conda 환경 준비
- `conda` 명령을 찾을 수 없다는 오류가 나면 멈추고, Anaconda 또는 Miniconda 설치가 필요하다고 알린다.
- `conda init powershell`은 PowerShell 설정 파일을 수정한다. 처음 한 번만 필요하고, 이미 초기화되어 있으면 다시 바꿀 내용이 없다고 나오는데 이것은 정상이다.
- `conda activate venv` 후 `conda env list`를 실행해 `venv` 앞에 `*` 표시가 있는지 확인한다. 활성화가 안 되었으면 다음 단계로 넘어가지 않는다.
- `venv` 환경이 없으면 사용자 동의 없이 새로 만들지 않는다. 멈추고 사용자에게 알린 뒤, 만들지 여부와 Python 버전을 물어본다.

### 패키지 설치
- `requirements.txt`가 없으면 멈추고 사용자에게 알린다.
- `requirements.txt`는 사용자 동의 없이 수정하지 않는다. 패키지 버전도 임의로 올리거나 내리지 않는다.
- 설치 중 오류가 나면 어떤 패키지가 실패했는지 알려 주고, 원인을 쉬운 말로 설명한다.

### 서버 실행 (uvicorn)
- `main:app`은 "`backend/main.py` 파일 안의 `app` 객체"라는 뜻이다. `main.py`가 없거나 `app`을 찾을 수 없으면 멈추고, 실제 위치를 확인해 사용자에게 알린다.
- 서버는 끝나지 않고 계속 실행되는 명령이다. `--reload` 옵션이 있어서 코드를 저장하면 서버가 자동으로 다시 시작된다는 점을 알려 준다.
- 서버가 뜨면 접속 주소 `http://127.0.0.1:8080`과 API 문서 주소 `http://127.0.0.1:8080/docs`를 알려 준다.
- 8080 포트가 이미 사용 중이면 다른 프로세스를 마음대로 종료하지 않는다. 사용자에게 알리고, 어떻게 할지 물어본다.

### 오류 처리
- 데이터베이스(PostgreSQL) 연결 오류가 나면 DB 서버 실행 여부와 `.env` 접속 정보를 확인하도록 안내한다. `.env` 내용은 화면에 그대로 출력하지 않는다.
- 오류가 나면 오류 메시지를 그대로 보여 주고, 원인과 해결 방법을 쉬운 말로 설명한다.
- 오류를 고치려고 코드나 설정 파일을 수정해야 하면, 수정하기 전에 무엇을 왜 바꾸는지 먼저 설명하고 동의를 받는다.

### 결과 보고
- 끝나면 conda 환경 이름, 설치 성공 여부, 접속 주소를 한두 줄로 알려 준다.