// 분석한 파일의 앞부분을 원본 값 그대로 보여 준다. 처리 방법은 반영하지 않는다.
export default function DataPreview({
  columns,
  rows,
}: {
  columns: string[];
  rows: (string | null)[][];
}) {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold">
        미리보기
        <span className="text-muted-foreground ml-2 text-sm font-normal">
          원본 앞 {rows.length}행
        </span>
      </h2>
      <div
        className="border-border overflow-x-auto rounded-2xl border"
        tabIndex={0}
        role="region"
        aria-label="파일 미리보기"
      >
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              {columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-3 py-3 text-left font-semibold whitespace-nowrap"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-border border-t">
                {row.map((value, index) => (
                  <td
                    key={columns[index]}
                    title={value ?? undefined}
                    className="max-w-64 truncate px-3 py-2.5 tabular-nums"
                  >
                    {value ?? (
                      <span className="text-muted-foreground">결측</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
