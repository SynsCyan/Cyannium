import pandas as pd

from ..entities.feature_entity import HandlingMethod

MAX_ONE_HOT_CATEGORIES = 50
# "Braund, Mr. Owen Harris"처럼 쉼표와 마침표 사이에 있는 호칭
TITLE_PATTERN = r"^[^,]*,\s*([^.]*)\."


def _tidy(number: float) -> int | float:
    return int(number) if float(number).is_integer() else float(number)


def _category_codes(original: pd.Series, parsed: pd.Series) -> tuple[pd.Series, list[str]]:
    """값을 정렬한 순서대로 0부터 번호를 매긴다. 결측은 -1이다."""
    source = parsed
    if not pd.api.types.is_numeric_dtype(parsed):
        source = original.astype(str).where(parsed.notna())
    codes, categories = pd.factorize(source, sort=True)
    codes = pd.Series(codes, index=original.index)
    names = [str(original[codes == code].iloc[0]) for code in range(len(categories))]
    return codes, names


def apply_handling(
    original: pd.Series, parsed: pd.Series, method: HandlingMethod
) -> pd.DataFrame:
    """컬럼 하나에 처리 방법을 적용한다. 원-핫 인코딩은 여러 컬럼, 제거는 빈 표를 돌려준다.

    original은 저장할 원본 값이고, parsed는 분석 표와 같은 기준으로 읽어 결측과 숫자를 판단하는 값이다.
    """
    name = original.name
    if method == "keep":
        return original.to_frame()
    if method == "drop":
        return pd.DataFrame(index=original.index)

    missing = parsed.isna()
    if missing.all():
        raise ValueError(f"{name}: 값이 모두 비어 있어 처리할 수 없습니다. 유지나 제거를 선택해 주세요.")
    if method in ("fill_median", "binning", "clip_outliers") and (
        not pd.api.types.is_numeric_dtype(parsed) or pd.api.types.is_bool_dtype(parsed)
    ):
        raise ValueError(f"{name}: 숫자가 아닌 값이 있어 이 처리 방법을 쓸 수 없습니다.")

    values = original.astype(object)
    if method == "fill_median":
        values = values.mask(missing, _tidy(parsed.median()))
    elif method == "fill_mode":
        # 최빈값이 여러 개면 정렬했을 때 첫 번째 값을 쓴다.
        most_common = parsed.mode().iloc[0]
        values = values.mask(missing, values[parsed == most_common].iloc[0])
    elif method == "clip_outliers":
        q1, q3 = parsed.quantile(0.25), parsed.quantile(0.75)
        low, high = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
        values = values.mask(parsed < low, _tidy(low)).mask(parsed > high, _tidy(high))
    elif method == "binning":
        # 사분위수로 나눈 1~4구간. 같은 값이 많으면 구간 수가 줄어든다.
        bins = pd.qcut(parsed, 4, labels=False, duplicates="drop")
        values = (bins + 1).astype("Int64")
    elif method == "label_encoding":
        codes, _ = _category_codes(original, parsed)
        values = codes.astype("Int64").mask(missing)
    elif method == "extract_title":
        values = original.astype(str).where(~missing).str.extract(TITLE_PATTERN, expand=False).str.strip()
        if values.isna().all():
            raise ValueError(f"{name}: '성, 호칭. 이름' 형식이 아니라 타이틀을 추출할 수 없습니다.")
    elif method == "one_hot_encoding":
        codes, categories = _category_codes(original, parsed)
        if len(categories) > MAX_ONE_HOT_CATEGORIES:
            raise ValueError(
                f"{name}: 값의 종류가 {len(categories)}개라 원-핫 인코딩할 수 없습니다"
                f"(최대 {MAX_ONE_HOT_CATEGORIES}개)."
            )
        return pd.concat(
            [(codes == code).astype(int).rename(f"{name}_{category}")
             for code, category in enumerate(categories)],
            axis=1,
        )
    return values.rename(name).to_frame()
