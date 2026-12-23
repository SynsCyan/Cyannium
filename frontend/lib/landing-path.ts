// 로그인하면 처음 보여 줄 화면. 관리자는 관리자 화면, 팀원은 팀 오피스를 먼저 본다.
export function landingPath(user: { is_admin?: unknown } | null): string {
  return user?.is_admin === true ? "/admin" : "/office";
}
