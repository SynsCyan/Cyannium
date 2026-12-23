# 4팀 서버 연동 안내

각자 만든 사이트에서 4팀 채팅과 접속 상태를 함께 보는 방법이다. 대화는 cyannium 서버에 모이고, 팀원 서버는 받은 키로 읽고 쓴다.

```
내 사이트 화면 → 내 서버(키 보관) → cyannium 서버 ← 다른 팀원 서버
```

## 1. 준비

cyannium 관리자에게 두 가지를 받아 **내 서버의** 환경변수에 넣는다.

```
TEAM_API_URL=(cyannium 백엔드 주소)
TEAM_API_KEY=(내 키)
```

- 키는 비밀번호와 같다. 브라우저 코드, Git, 채팅방에 올리지 않는다. `NEXT_PUBLIC_`이나 `VITE_`로 시작하는 변수에 넣으면 공개된다.
- 화면에서 cyannium 서버를 바로 부르지 않는다. 반드시 내 서버를 거친다.
- 내 서버에서도 로그인한 사람만 쓰게 막는다. 내 키로 쓴 글은 모두 내 이름으로 올라간다.
- 키가 새어 나갔으면 관리자에게 바로 알린다. 그 키만 바꾸면 된다.

## 2. 주소

모든 요청에 `X-Team-Key: (내 키)` 헤더를 넣는다.

| 요청 | 하는 일 |
|---|---|
| `GET /team-api/messages` | 최근 글 100개. 오래된 글이 먼저 온다 |
| `GET /team-api/messages?after_id=120` | 120번 다음 글만. 한 번에 100개까지 |
| `POST /team-api/messages` | 글쓰기. 본문은 `{"text": "안녕하세요"}`, 2,000자까지 |
| `GET /team-api/office` | 팀원 목록과 접속 상태 채널 정보 |

글 하나는 이렇게 생겼다. `sender_id`는 팀원 목록의 `id`와 같다.

```json
{
  "id": 121,
  "created_at": "2026-12-23T03:00:00+00:00",
  "sender_id": 14,
  "sender_name": "홍길동",
  "sender_nickname": "example",
  "body": "안녕하세요"
}
```

| 오류 | 뜻 |
|---|---|
| 401 | 키가 없거나 틀렸다 |
| 400, 422 | 내용이 비었거나 너무 길다 |
| 502 | cyannium 서버가 데이터베이스에 연결하지 못했다. 잠시 뒤 다시 시도한다 |

## 3. 내 서버 예시 (FastAPI)

```python
import os
import httpx
from fastapi import APIRouter, Depends, HTTPException

router = APIRouter()

def call(method: str, path: str, **kwargs):
    try:
        response = httpx.request(
            method,
            os.environ["TEAM_API_URL"].rstrip("/") + path,
            headers={"X-Team-Key": os.environ["TEAM_API_KEY"]},
            timeout=15,
            **kwargs,
        )
    except httpx.RequestError as error:
        raise HTTPException(502, "팀 서버에 연결할 수 없습니다.") from error
    if not response.is_success:
        raise HTTPException(502, "팀 서버가 요청을 처리하지 못했습니다.")
    return response.json()

# require_login은 내 사이트의 로그인 확인 함수로 바꾼다.
@router.get("/team/messages", dependencies=[Depends(require_login)])
def messages(after_id: int = 0):
    return call("GET", "/team-api/messages", params={"after_id": after_id} if after_id else None)

@router.post("/team/messages", dependencies=[Depends(require_login)])
def send(data: dict):
    return call("POST", "/team-api/messages", json={"text": str(data.get("text", ""))})

@router.get("/team/office", dependencies=[Depends(require_login)])
def office():
    return call("GET", "/team-api/office")
```

## 4. 새 글과 접속 상태를 바로 보기 (화면)

`GET /team-api/office`가 주는 `supabase_url`, `supabase_publishable_key`, `channel`, `me`로 실시간 채널에 들어간다. 이 키는 화면에 써도 되는 공개 키다. `channel`은 로그인한 사람에게만 준다.

```js
import { createClient } from "@supabase/supabase-js";

const office = await fetch("/team/office").then((r) => r.json());
const supabase = createClient(office.supabase_url, office.supabase_publishable_key, {
  auth: { persistSession: false },
});

const channel = supabase.channel(office.channel, {
  config: { presence: { key: String(office.me) } },
});

channel
  // 새 글이 왔다는 신호만 온다. 내용은 내 서버의 /team/messages?after_id=... 로 다시 받는다.
  .on("broadcast", { event: "chat" }, () => loadNewMessages())
  // { "14": [{ status: "online", at: ... }] } 처럼 팀원 id별로 들어 있다.
  .on("presence", { event: "sync" }, () => showStatus(channel.presenceState()))
  .subscribe((state) => {
    // status: online(접속), meeting(회의 중), away(자리 비움)
    if (state === "SUBSCRIBED") channel.track({ status: "online", at: Date.now() });
  });
```

신호를 놓칠 수 있으니 20초에 한 번쯤 새 글을 직접 확인한다. 실시간 채널을 쓰지 않고 이렇게 확인만 해도 채팅은 된다.

글 내용은 다른 사람이 쓴 것이므로 화면에 HTML로 넣지 말고(`innerHTML` 금지) 글자로만 보여 준다.
