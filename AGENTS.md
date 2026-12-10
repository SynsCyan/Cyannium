@CLAUDE.md

AGENTS.md — Cyannium Harness
이 저장소의 모든 AI 에이전트는 아래 아키텍처 불변 규칙과 카파시(Karpathy) 코딩 규칙을 따른다.

1. 필수 데이터 흐름 불변 규칙 (Harness Boundary)
모든 데이터 입출력은 반드시 아래 단일 경로만 사용한다.

[Frontend (frontend/)]  <--->  [Backend (backend/main.py)]  <--->  [Supabase]
입력 규칙 (Frontend → Backend → Supabase)
프론트엔드에서 입력된 모든 데이터(로그인 이메일/비밀번호, 챗 질문, 사용자 데이터 등)는 반드시 백엔드 API(http://127.0.0.1:8080/...)로만 전송한다.
백엔드(backend/main.py)가 입력값 검증 및 정제를 수행한 뒤, 백엔드에서만 backend/.env의 설정을 사용해 Supabase로 요청을 보낸다.
출력 규칙 (Supabase → Backend → Frontend)
Supabase에서 반환된 인증 결과·조회 데이터·오류는 반드시 백엔드를 거쳐 프론트엔드에 필요한 최소한의 안전한 응답 형태로 가공한 뒤 반환한다.
프론트엔드는 백엔드가 승인(2xx 및 명시적 성공 플래그)한 응답만 신뢰하여 화면 상태를 전환한다.
절대 금지 사항 (Hard Guardrails)
프론트엔드 직접 연동 금지: frontend/에 @supabase/supabase-js 설치, SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY 참조, Supabase REST/Auth 엔드포인트(*.supabase.co) 직접 fetch 호출 금지.
시크릿 노출 금지: backend/.env 값이나 Supabase 키/내부 에러 원문을 프론트엔드 코드·클라이언트 번들·API 에러 응답에 그대로 노출하지 않는다.
우회 승인 금지: 백엔드/Supabase 검증을 건너뛰고 프론트엔드 상태만으로 로그인 성공 처리하거나 데이터를 저장·반환하지 않는다.
2. 카파시 규칙 (Karpathy Guidelines)
1) Think Before Coding (구현 전 가정 점검)
요구사항, 데이터 흐름, Supabase 대상(Auth vs DB 테이블), API 계약이 불명확하면 추측으로 코드를 작성하지 말고 먼저 질문한다.
구현 방식에 선택지가 있으면 트레이드오프를 짧게 설명하고 합의를 구한다.
작업 전 수정 대상 파일과 영향을 먼저 파악한다.
2) Simplicity First (단순성 우선)
문제를 해결하는 가장 단순하고 직접적인 코드만 작성한다.
요청되지 않은 추상화, 과도한 계층 분리, 미래를 대비한 미사용 옵션/래퍼/유틸리티를 만들지 않는다.
현재 구조(frontend/ 루트 + components/, backend/main.py)를 불필요하게 재구성하지 않는다.
3) Surgical Changes (외과적 최소 수정)
요청된 작업과 직접 관련된 파일과 라인만 변경한다.
무관한 기존 코드, 주석, 스타일, 인접 로직을 임의로 리팩터링하거나 포맷팅하지 않는다.
이번 변경으로 인해 직접 발생한 미사용 import/변수만 정리한다.
4) Goal-Driven Execution (목표 기반 검증)
코드를 작성하기 전에 "무엇이 성공이고 무엇이 실패인지" 검증 기준을 세운다.
수정 후 반드시 실제 도구/명령으로 검증하며, 직접 실행해 확인하지 않은 결과는 통과했다고 말하지 않는다.
3. 프로젝트 구조 및 검증 하네스
디렉터리 및 책임
frontend/: Next.js App Router + React 19 + TypeScript(strict) + Tailwind CSS v4 + shadcn/ui + Zustand + Lucide React + ESLint
라우트(Server Component): frontend/app/layout.tsx(공통 레이아웃), app/page.tsx(/), app/titanic/page.tsx, app/saju/page.tsx, app/login/page.tsx, app/chat/page.tsx
Client Component(브라우저 기능이 필요한 것만): frontend/components/navbar.tsx, mail-dialog.tsx, login-form.tsx, chat.tsx, theme-sync.tsx, titanic/summary-stats.tsx, titanic/survival-predictor.tsx
UI 컴포넌트: frontend/components/ui/* (shadcn/ui 생성 코드, cn 유틸은 cn 패키지)
전역 상태(Zustand): frontend/stores/theme-store.ts(테마, localStorage 저장), auth-store.ts(로그인 여부, 메모리 전용), mail-store.ts(메일 대화상자 열림)
로그인 흐름: login-form.tsx가 백엔드 /login 성공(2xx + ok) 시에만 auth-store를 true로 바꾸고 /chat으로 이동, /chat은 미로그인 시 /login으로 이동
스타일/설정: frontend/app/globals.css, components.json, eslint.config.mjs, next.config.ts, postcss.config.mjs, vercel.json(framework: nextjs)
백엔드 통신만 허용 (http://127.0.0.1:8080/*)
개발 서버: frontend/에서 npm run dev (http://127.0.0.1:5173, 백엔드 CORS 허용 출처와 일치)
backend/: FastAPI + uvicorn + httpx + python-dotenv
API 서버: backend/main.py (/login, /chat, /send-mail) + 타이타닉 라우터 backend/titanic/controller/titanic_controller.py (/titanic)
환경 변수: backend/.env (SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) — 백엔드 전용
배포: Vercel 프로젝트 cyannium(Root Directory: frontend). 저장소 루트 .vercelignore가 frontend 외 파일(backend/.env 등)의 업로드를 막는다.
변경 후 필수 검증 체크리스트
경계 점검: frontend/ 코드에 Supabase URL, 키, 직접 호출 코드가 없는지 확인한다.
프론트엔드 검증: frontend/에서 npm run lint(Error 0, Warning 0), npx tsc --noEmit, npm run build(next build)가 모두 오류 없이 통과하는지 확인한다.
백엔드 검증: backend/에서 FastAPI TestClient 또는 실행 서버로 정상 요청(200)과 거부/실패 요청(예: 잘못된 자격 증명 401)이 의도대로 동작하는지 확인한다.
