@AGENTS.md

# CLAUDE.md — Claude Code Harness

`@AGENTS.md`의 모든 규칙을 기본 하네스로 적용하며, 작업 시 아래 실행 원칙을 준수한다.

## 작업 실행 체크포인트
1. **Before Edit**: 변경이 `Frontend ↔ Backend(FastAPI) ↔ Supabase` 경계를 지키는지 확인하고, 모호한 점은 먼저 질문한다.
2. **During Edit**: 요청된 범위만 최소한으로 수정하며, 프론트엔드에 Supabase 키/클라이언트/직접 호출을 절대 두지 않는다.
3. **After Edit**:
   - `frontend/` 변경 시 `npm run build` (`tsc --noEmit && vite build`) 실행 및 결과 확인
   - `backend/` 변경 시 `FastAPI TestClient` 등으로 성공/실패 케이스 실제 검증
   - 실제 실행·관찰한 파일 경로, 심볼, 테스트 결과만 보고한다.

# CLAUDE.md — Claude Code Harness

`@AGENTS.md`의 모든 규칙을 기본 하네스로 적용하며, 작업 시 아래 실행 원칙을 준수한다.

## 작업 실행 체크포인트
1. **Before Edit**: 변경이 `Frontend ↔ Backend(FastAPI) ↔ Supabase` 경계를 지키는지 확인하고, 모호한 점은 먼저 질문한다.
2. **During Edit**: 요청된 범위만 최소한으로 수정하며, 프론트엔드에 Supabase 키/클라이언트/직접 호출을 절대 두지 않는다.
3. **After Edit**:
   - `frontend/` 변경 시 `npm run build` (`tsc --noEmit && vite build`) 실행 및 결과 확인
   - `backend/` 변경 시 `FastAPI TestClient` 등으로 성공/실패 케이스 실제 검증
   - 실제 실행·관찰한 파일 경로, 심볼, 테스트 결과만 보고한다.
