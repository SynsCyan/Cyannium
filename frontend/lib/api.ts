// FastAPI 게이트웨이 주소. 배포 환경에서는 NEXT_PUBLIC_API_BASE_URL로 지정한다.
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8080"
).replace(/\/+$/, "");

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}
