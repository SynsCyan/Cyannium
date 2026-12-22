import io
from pathlib import Path

import pandas as pd

from ...domain.entities.feature_entity import HandlingMethod
from ...domain.handler.column_handler import apply_handling

# 업로드한 파일과 변환한 CSV를 저장하는 폴더: backend/launcher/feature/data
DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"

# 분석 결과에 함께 보여 줄 원본 행 수
PREVIEW_ROWS = 10

# 합계 행으로 보는 값. 띄어쓰기와 대소문자는 무시한다.
TOTAL_LABELS = {"계", "합계", "총계", "소계", "누계", "total", "subtotal", "grandtotal"}

# 업로드할 수 있는 확장자. 엑셀은 .xlsx(openpyxl), .xls(xlrd)로 읽는다.
CSV_EXTENSIONS = {".csv"}
EXCEL_EXTENSIONS = {".xlsx", ".xls"}
ALLOWED_EXTENSIONS = CSV_EXTENSIONS | EXCEL_EXTENSIONS


class FeatureInteractor():

    def save_file(self, file_name: str, content: bytes) -> dict:
        # 반환 키는 프론트 FileUploadResponse 타입과 반드시 일치해야 한다.
        if not content:
            raise ValueError("빈 파일입니다.")

        # 경로 부분은 버리고 파일 이름만 써서 data 폴더 밖으로 저장되지 않게 한다.
        safe_name = Path(file_name).name
        suffix = Path(safe_name).suffix.lower()
        if not safe_name or suffix not in ALLOWED_EXTENSIONS:
            raise ValueError("올바른 CSV·엑셀 파일 이름이 아닙니다.")

        return self._write_file(DATA_DIR, safe_name, content)

    @staticmethod
    def _write_file(folder: Path, file_name: str, content: bytes) -> dict:
        # 같은 이름의 파일이 있으면 덮어쓰지 않고 이름 뒤에 _1, _2 …를 붙인다.
        target = folder / file_name
        stem, suffix = target.stem, target.suffix
        counter = 1
        while target.exists():
            target = folder / f"{stem}_{counter}{suffix}"
            counter += 1

        # Vercel처럼 파일을 쓸 수 없는 서버도 있어, 폴더는 서버를 켤 때가 아니라 저장할 때 만든다.
        try:
            folder.mkdir(parents=True, exist_ok=True)
            target.write_bytes(content)
        except OSError as error:
            raise ValueError("이 서버에는 파일을 저장할 수 없습니다.") from error
        return {"file_name": target.name, "size_bytes": len(content)}

    def _read_csv(self, content: bytes, **options) -> pd.DataFrame:
        try:
            return pd.read_csv(io.BytesIO(content), encoding="utf-8-sig", **options)
        except UnicodeDecodeError:
            # 엑셀에서 저장한 한글 CSV(CP949)도 읽을 수 있게 한 번 더 시도한다.
            try:
                return pd.read_csv(io.BytesIO(content), encoding="cp949", **options)
            except Exception as error:
                raise ValueError("CSV 파일을 읽을 수 없습니다.") from error
        except pd.errors.EmptyDataError as error:
            raise ValueError("빈 CSV 파일입니다.") from error
        except pd.errors.ParserError as error:
            raise ValueError("CSV 형식이 올바르지 않습니다.") from error

    def _read_excel(self, content: bytes, **options) -> tuple[pd.DataFrame, int]:
        """첫 번째 시트의 표와, 표 밖이라 제외한 제목·설명 줄 수를 돌려준다."""
        try:
            with pd.ExcelFile(io.BytesIO(content)) as workbook:
                filled = workbook.parse(0, header=None).notna()
                header, row_count = self._find_table(filled)
                df = workbook.parse(0, header=header, nrows=row_count, **options)
        except Exception as error:
            raise ValueError("엑셀 파일을 읽을 수 없습니다.") from error
        if header == 0:
            return df, 0
        # 표 왼쪽 여백처럼 열 이름과 값이 모두 빈 열은 표가 아니다.
        margins = [
            name for index, name in enumerate(df.columns)
            if not filled.iloc[header : header + 1 + row_count, index].any()
        ]
        return df.drop(columns=margins), len(filled) - 1 - row_count

    @staticmethod
    def _find_table(filled: pd.DataFrame) -> tuple[int, int]:
        """열 이름이 있는 줄 번호와 데이터 줄 수를 찾는다.

        첫 줄의 절반 이상이 비어 있으면 제목으로 보고, 절반 이상 채워진 첫 줄을 열 이름으로 쓴다.
        이때 표 아래에 한 칸만 채워진 줄은 설명으로 보고 제외한다.
        """
        counts = filled.sum(axis=1).tolist()
        width = max(counts, default=0)
        header = next((row for row, count in enumerate(counts) if count * 2 >= width), 0)
        end = len(counts)
        if header > 0 and width > 2:
            while end > header + 1 and counts[end - 1] <= 1:
                end -= 1
        return header, max(end - header - 1, 0)

    @staticmethod
    def _find_totals(df: pd.DataFrame) -> pd.Series:
        """한 칸이라도 '계', '합계' 같은 값이 있는 행을 찾는다."""
        return df.apply(
            lambda column: column.map(
                lambda value: isinstance(value, str)
                and "".join(value.split()).lower() in TOTAL_LABELS
            )
        ).any(axis=1)

    @staticmethod
    def _drop_rows(df: pd.DataFrame, rows: pd.Series) -> pd.DataFrame:
        # 글자가 섞여 있던 컬럼에 숫자만 남으면 숫자형으로 바꾼다.
        return df[~rows].reset_index(drop=True).infer_objects()

    def save_csv(
        self,
        file_name: str,
        content: bytes,
        columns: list[str],
        methods: list[HandlingMethod],
        exclude_totals: bool = False,
    ) -> dict:
        """선택한 컬럼에 처리 방법을 적용하고 CSV로 변환해 DATA_DIR에 저장한다."""
        # 반환 키는 프론트 FileUploadResponse 타입과 반드시 일치해야 한다.
        csv_content = self._to_csv(file_name, content, columns, methods, exclude_totals)
        # 경로 부분은 버리고 파일 이름만 써서 폴더 밖으로 저장되지 않게 한다.
        return self._write_file(DATA_DIR, f"{Path(file_name).stem}.csv", csv_content)

    def _to_csv(
        self,
        file_name: str,
        content: bytes,
        columns: list[str],
        methods: list[HandlingMethod],
        exclude_totals: bool,
    ) -> bytes:
        """methods는 columns와 같은 순서다. 엑셀에서 한글이 깨지지 않도록 BOM을 붙인다."""
        if not columns:
            raise ValueError("컬럼을 하나 이상 선택해 주세요.")
        if len(columns) != len(methods):
            raise ValueError("컬럼과 처리 방법의 개수가 다릅니다.")

        # original은 "001"이나 "NA" 같은 값이 바뀌지 않도록 원본 글자를 그대로 읽고,
        # parsed는 분석 표와 같은 기준으로 읽는다.
        if Path(file_name).suffix.lower() in EXCEL_EXTENSIONS:
            original, _ = self._read_excel(content, keep_default_na=False, na_values=[""])
            # 빈 칸 때문에 1.0으로 읽힌 정수를 1로 되돌린다.
            original = original.convert_dtypes()
            parsed, _ = self._read_excel(content)
        else:
            original = self._read_csv(content, dtype=str, keep_default_na=False)
            parsed = self._read_csv(content)
        original.columns = [str(name) for name in original.columns]
        parsed.columns = original.columns
        if exclude_totals:
            totals = self._find_totals(parsed)
            # 글자와 섞여 있던 정수가 1.0으로 저장되지 않게 한다.
            original = self._drop_rows(original, totals).convert_dtypes()
            parsed = self._drop_rows(parsed, totals)

        unknown = [name for name in columns if name not in original.columns]
        if unknown:
            raise ValueError(f"파일에 없는 컬럼입니다: {', '.join(unknown)}")
        selected = dict(zip(columns, methods))
        result = pd.concat(
            [apply_handling(original[name], parsed[name], selected[name])
             for name in original.columns if name in selected],
            axis=1,
        )
        if result.columns.empty:
            raise ValueError("모든 컬럼이 제거되어 저장할 내용이 없습니다.")
        return result.to_csv(index=False).encode("utf-8-sig")

    def profile_file(
        self, file_name: str, content: bytes, exclude_totals: bool = False
    ) -> dict:
        # 반환 키는 프론트 CsvProfileResponse 타입과 반드시 일치해야 한다.
        skipped_row_count = 0
        if Path(file_name).suffix.lower() in EXCEL_EXTENSIONS:
            df, skipped_row_count = self._read_excel(content)
            # 빈 칸 때문에 1.0으로 읽힌 정수를 1로 되돌려 보여 준다.
            preview = df.convert_dtypes()
        else:
            df = self._read_csv(content)
            # "001" 같은 값이 바뀌지 않도록 원본 글자를 그대로 보여 준다.
            preview = self._read_csv(
                content, dtype=str, keep_default_na=False, na_values=[""]
            )

        if df.empty:
            raise ValueError("데이터 행이 없는 파일입니다.")

        totals = self._find_totals(df)
        if exclude_totals:
            df = self._drop_rows(df, totals)
            preview = self._drop_rows(preview, totals).convert_dtypes()
            if df.empty:
                raise ValueError("합계 행을 빼면 남는 데이터가 없습니다.")

        row_count = len(df)
        features = []
        for column_name in df.columns:
            column = df[column_name]
            missing_count = int(column.isna().sum())
            outlier_count = None
            # 측정 척도는 자동 추정이다: 숫자형은 비율, 그 외는 명목.
            if pd.api.types.is_numeric_dtype(column) and not pd.api.types.is_bool_dtype(column):
                scale = "ratio"
                # 이상치는 IQR 1.5배 규칙으로 센다.
                q1, q3 = column.quantile(0.25), column.quantile(0.75)
                iqr = q3 - q1
                outlier_count = int(((column < q1 - 1.5 * iqr) | (column > q3 + 1.5 * iqr)).sum())
            else:
                scale = "nominal"
            features.append({
                "feature": str(column_name),
                "column_name": str(column_name),
                "data_type": str(column.dtype),
                "scale": scale,
                "missing_count": missing_count,
                "missing_rate": round(missing_count * 100 / row_count, 1),
                "outlier_count": outlier_count,
            })

        return {
            "file_name": file_name,
            "row_count": row_count,
            "skipped_row_count": skipped_row_count,
            "total_row_count": int(totals.sum()),
            "column_count": len(df.columns),
            "features": features,
            "preview_rows": [
                [None if pd.isna(value) else str(value) for value in row]
                for row in preview.head(PREVIEW_ROWS).itertuples(index=False, name=None)
            ],
        }
