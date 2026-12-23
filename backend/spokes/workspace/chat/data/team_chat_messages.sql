-- 4팀 채팅. 백엔드(service_role)만 읽고 쓴다.
create table if not exists public.team_chat_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- 주소록(users)의 id. 주소록에서 지워도 대화는 남도록 연결하지 않는다.
  sender_id bigint not null,
  sender_name text not null,
  sender_nickname text not null default '',
  -- 백엔드가 암호화한 글(enc:v1:...). 2000자를 암호화하면 1만 자를 넘을 수 있다.
  body text not null check (char_length(body) between 1 and 12000)
);

alter table public.team_chat_messages enable row level security;
revoke all on public.team_chat_messages from anon, authenticated, service_role;
grant select, insert on public.team_chat_messages to service_role;
