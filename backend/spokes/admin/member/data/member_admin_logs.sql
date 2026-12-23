-- 관리자가 회원을 정지·해제·삭제한 기록. 백엔드(service_role)만 읽고 쓴다.
create table if not exists public.member_admin_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor_email text not null,
  action text not null check (action in ('ban', 'unban', 'delete')),
  target_id uuid not null,
  target_email text not null,
  result text not null default 'started' check (result in ('started', 'done', 'failed'))
);

alter table public.member_admin_logs enable row level security;
revoke all on public.member_admin_logs from anon, authenticated, service_role;
-- 기록은 지울 수 없고, 결과(result)만 바꿀 수 있다.
grant select, insert on public.member_admin_logs to service_role;
grant update (result) on public.member_admin_logs to service_role;
