from datetime import time, timedelta, timezone

# 개발 보고가 다루는 시간. 전날 저녁 6시부터 아침 7시까지(한국 시간)다.
KST = timezone(timedelta(hours=9))
REPORT_START = time(18)
REPORT_END = time(7)

# 보고에 보여 줄 할 일 수
MAX_TODO = 10
