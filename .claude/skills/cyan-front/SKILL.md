---
name: cyan-front
description: "프론트엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd frontend
npm ci
npm run dev
```

## 필수 규칙 (MUST)

### 실행 전 확인
- 명령어는 프로젝트 최상위 폴더에서 시작한다. `frontend` 폴더가 없으면 멈추고 사용자에게 알린다.
- `node -v`로 Node.js 버전을 확인한다. Next.js 실행에 필요한 버전보다 낮으면 멈추고, 필요한 버전을 쉬운 말로 알려 준다.
- `frontend/package-lock.json`이 없으면 `npm ci`가 실패한다. 이때는 멈추고 사용자에게 알린 뒤, 동의를 받으면 `npm install`로 대신 설치한다.

### 설치 (npm ci)
- `npm ci`는 `node_modules`를 지우고 lock 파일에 적힌 버전 그대로 다시 설치한다. 버전을 임의로 바꾸지 않는다.
- `package.json`과 `package-lock.json`은 사용자 동의 없이 수정하지 않는다.
- `npm audit fix --force`처럼 패키지 버전을 강제로 바꾸는 명령은 실행하지 않는다.

### 서버 실행 (npm run dev)
- `npm run dev`는 끝나지 않고 계속 실행되는 명령이다. 터미널이 멈춘 것처럼 보여도 정상이라는 점을 알려 준다.
- 서버가 뜨면 접속 주소(기본값 `http://localhost:3000`)를 알려 준다.
- 포트가 이미 사용 중이라는 오류가 나면 다른 프로세스를 마음대로 종료하지 않는다. 사용자에게 알리고, 어떻게 할지 물어본다.

### 오류 처리
- 오류가 나면 오류 메시지를 그대로 보여 주고, 원인과 해결 방법을 쉬운 말로 설명한다.
- 오류를 고치려고 코드나 설정 파일을 수정해야 하면, 수정하기 전에 무엇을 왜 바꾸는지 먼저 설명하고 동의를 받는다.

### 결과 보고
- 끝나면 설치 성공 여부와 접속 주소를 한두 줄로 알려 준다.