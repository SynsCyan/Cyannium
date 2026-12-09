# CLAUDE.md — Claude Code Harness

`@AGENTS.md`의 모든 규칙을 기본 하네스로 적용하며, 작업 시 아래 실행 원칙을 준수한다.

## 작업 실행 체크포인트
1. **Before Edit**: 변경이 `Frontend ↔ Backend(FastAPI) ↔ Supabase` 경계를 지키는지 확인하고, 모호한 점은 먼저 질문한다.
2. **During Edit**: 요청된 범위만 최소한으로 수정하며, 프론트엔드에 Supabase 키/클라이언트/직접 호출을 절대 두지 않는다.
3. **After Edit**:
   - `frontend/` 변경 시 `npm run lint`, `npx tsc --noEmit`, `npm run build`(`next build`) 실행 및 결과 확인
   - `backend/` 변경 시 `FastAPI TestClient` 등으로 성공/실패 케이스 실제 검증
   - 실제 실행·관찰한 파일 경로, 심볼, 테스트 결과만 보고한다.

## 표준 기술 스택
- Framework: Next.js App Router
- Language: TypeScript
- UI: shadcn/ui
- CSS: Tailwind CSS
- Global State: Zustand
- Icon: Lucide React
- Backend: FastAPI
- Database / Auth: Supabase
- Package Manager: npm
- Linter: ESLint

## 기존 코드 리팩터링
- 기존 React/Vite 기반 프론트엔드를 Next.js App Router 기반으로 전환한다.
- 표준 기술 스택과 일치하지 않는 기존 코드는 리팩터링한다.
- 기존 UI 컴포넌트는 shadcn/ui와 Tailwind CSS 기반으로 전환한다.
- 클라이언트 전역 상태는 Zustand로 통합한다.
- 역할이 중복되는 기존 라이브러리는 대체 후 제거한다.
- 기존 서비스의 기능과 비즈니스 로직은 유지한다.
- FastAPI를 통한 Supabase 단일 게이트웨이 구조는 반드시 유지한다.
- 본 리팩터링은 외과적 수정 원칙의 승인된 예외로 적용하되, 전환에 필요한 범위만 변경한다.

## 의존성 통제
- 표준 기술 스택을 임의로 변경하지 않는다.
- 기존 표준 라이브러리와 컴포넌트를 우선 재사용한다.
- 표준 기술 스택으로 전환하는 데 필요한 의존성 설치 및 제거는 허용한다.
- 그 외 신규 라이브러리 설치 및 버전 변경은 사용자 승인을 받는다.
- shadcn/ui 공식 필수 의존성은 허용한다.
- MUI, Ant Design, Chakra UI, Bootstrap, Redux, Jotai, Recoil, MobX, styled-components 등 표준 기술과 역할이 중복되는 라이브러리의 설치 및 사용을 금지한다.

## 코드 품질 통제
- TypeScript strict 모드를 강제한다.
- 명시적 `any` 및 타입 검사 우회를 금지한다.
- ESLint Error 0, Warning 0을 강제한다.
- `eslint-disable`, `@ts-ignore`, `@ts-nocheck` 사용을 금지한다.
- 미사용 변수 및 import를 제거한다.
- React Hooks 규칙을 엄격하게 준수한다.
- ESLint 검사 대상에서 소스 파일을 임의로 제외하지 않는다.
- 오류 해결을 목적으로 검사 규칙을 완화하거나 비활성화하지 않는다.
- 하네스 및 품질 검증 설정을 사용자 승인 없이 변경하지 않는다.

## Next.js 개발 규칙
- Server Component를 우선 사용한다.
- 필요한 경우에만 Client Component를 사용한다.
- 지역 상태는 React 기본 기능으로 관리한다.
- 클라이언트 전역 상태는 Zustand로 관리한다.
- 모든 업무 데이터 및 인증 요청은 FastAPI를 경유한다.
- Next.js 내부에 FastAPI의 비즈니스 로직을 중복 구현하지 않는다.

## 작업 완료 검증
1. 미승인 의존성 및 금지 라이브러리 검사
2. ESLint Error 0, Warning 0 검사 (`npm run lint`)
3. TypeScript 타입 검사 (`npx tsc --noEmit`)
4. Production Build 검사 (`npm run build`)
5. 기존 기능 및 API 연동 회귀 검사

- 모든 검증을 통과해야 작업 완료로 판단한다.
- 검증하지 못한 항목은 사유와 함께 보고한다.
- 설정을 수정하여 코드를 통과시키지 않는다.
- 코드를 수정하여 설정을 통과시킨다.
