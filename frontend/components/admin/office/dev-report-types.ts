// GET /admin/dev-reports 응답. 키는 백엔드 dev_report_schema.py와 일치해야 한다.
export type ReportItem = { text: string; commit: string; url: string };

export type DevReport = {
  date: string;
  title: string;
  period: string;
  source: "git" | "routine" | string;
  commit_count: number;
  done: ReportItem[];
  not_done: ReportItem[];
  next: ReportItem[];
};

export type DevReportList = { reports: DevReport[] };
