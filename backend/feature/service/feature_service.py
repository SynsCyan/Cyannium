import io
from pathlib import Path

import pandas as pd

# 업로드한 파일을 저장하는 폴더: backend/feature/data
DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# 업로드할 수 있는 확장자. 엑셀은 .xlsx(openpyxl), .xls(xlrd)로 읽는다.
CSV_EXTENSIONS = {".csv"}
EXCEL_EXTENSIONS = {".xlsx", ".xls"}
ALLOWED_EXTENSIONS = CSV_EXTENSIONS | EXCEL_EXTENSIONS


class FeatureService():

    def __init__(self):
        DATA_DIR.mkdir(parents=True, exist_ok=True)

    def save_file(self, file_name: str, content: bytes) -> dict:
        # 반환 키는 프론트 FileUploadResponse 타입과 반드시 일치해야 한다.
        if not content:
            raise ValueError("빈 파일입니다.")

        # 경로 부분은 버리고 파일 이름만 써서 data 폴더 밖으로 저장되지 않게 한다.
        safe_name = Path(file_name).name
        suffix = Path(safe_name).suffix.lower()
        if not safe_name or suffix not in ALLOWED_EXTENSIONS:
            raise ValueError("올바른 CSV·엑셀 파일 이름이 아닙니다.")

        # 같은 이름의 파일이 있으면 덮어쓰지 않고 이름 뒤에 _1, _2 …를 붙인다.
        target = DATA_DIR / safe_name
        stem = Path(safe_name).stem
        counter = 1
        while target.exists():
            target = DATA_DIR / f"{stem}_{counter}{suffix}"
            counter += 1

        target.write_bytes(content)
        return {"file_name": target.name, "size_bytes": len(content)}

    def _read_csv(self, content: bytes) -> pd.DataFrame:
        try:
            return pd.read_csv(io.BytesIO(content), encoding="utf-8-sig")
        except UnicodeDecodeError:
            # 엑셀에서 저장한 한글 CSV(CP949)도 읽을 수 있게 한 번 더 시도한다.
            try:
                return pd.read_csv(io.BytesIO(content), encoding="cp949")
            except Exception as error:
                raise ValueError("CSV 파일을 읽을 수 없습니다.") from error
        except pd.errors.EmptyDataError as error:
            raise ValueError("빈 CSV 파일입니다.") from error
        except pd.errors.ParserError as error:
            raise ValueError("CSV 형식이 올바르지 않습니다.") from error

    def _read_excel(self, content: bytes) -> pd.DataFrame:
        # 시트가 여러 개면 첫 번째 시트만 분석한다.
        try:
            return pd.read_excel(io.BytesIO(content), sheet_name=0)
        except Exception as error:
            raise ValueError("엑셀 파일을 읽을 수 없습니다.") from error

    def profile_file(self, file_name: str, content: bytes) -> dict:
        # 반환 키는 프론트 CsvProfileResponse 타입과 반드시 일치해야 한다.
        if Path(file_name).suffix.lower() in EXCEL_EXTENSIONS:
            df = self._read_excel(content)
        else:
            df = self._read_csv(content)

        if df.empty:
            raise ValueError("데이터 행이 없는 파일입니다.")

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
            "column_count": len(df.columns),
            "features": features,
        }
