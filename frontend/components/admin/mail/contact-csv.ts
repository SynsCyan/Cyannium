import type { ContactInput } from "./types";

// 따옴표로 감싼 칸과 칸 안의 쉼표·줄바꿈을 처리한다.
function parseRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim()));
}

// 첫 줄은 name,email,team,role 머리글이다. 순서가 달라도 머리글 이름으로 찾는다.
export function parseContactCsv(text: string): ContactInput[] {
  const rows = parseRows(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("가져올 사람이 없습니다. 첫 줄에 name,email,team,role 머리글이 있어야 합니다.");
  const header = rows[0].map((value) => value.trim().toLowerCase());
  const column = (name: string) => header.indexOf(name);
  const nameAt = column("name");
  const emailAt = column("email");
  if (nameAt < 0 || emailAt < 0) throw new Error("첫 줄에 name과 email 머리글이 있어야 합니다.");
  const teamAt = column("team");
  const roleAt = column("role");
  const value = (cells: string[], at: number) => (at < 0 ? "" : (cells[at] ?? "").trim());
  return rows.slice(1).map((cells) => ({
    name: value(cells, nameAt),
    email: value(cells, emailAt),
    team: value(cells, teamAt),
    role: value(cells, roleAt),
  }));
}
