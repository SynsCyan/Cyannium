// GET /admin/game/report 응답 구조. 키는 backend/spokes/admin/game/.../schema/dev_report_schema.py와 일치해야 한다.
export type ReportItem = { text: string; url: string };

export type DevReport = {
  repository: string;
  start: string;
  end: string;
  changed: boolean;
  working: ReportItem[];
  broken: ReportItem[];
  todo: ReportItem[];
  commits: ReportItem[];
  unknown: string[];
};
