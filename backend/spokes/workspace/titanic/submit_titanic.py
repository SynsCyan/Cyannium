"""Kaggle 제출 파일을 만든다. backend 폴더에서 실행: python -m spokes.titanic.submit_titanic"""

from pathlib import Path

from spokes.workspace.titanic.use_cases.interactors.titanic_interactor import TitanicInteractor

OUTPUT_PATH = Path(__file__).resolve().parent / "submission.csv"


def main() -> None:
    service = TitanicInteractor()
    service.preprocess()

    scores = service.learning()
    for name, accuracy in sorted(scores.items(), key=lambda item: item[1], reverse=True):
        print(f"{name}: {accuracy:.4f}")

    # 교차 검증 정확도가 가장 높은 전략으로 전체 학습 데이터를 학습한다.
    best = max(service.strategies, key=lambda strategy: scores[strategy.name])
    service.modeling(best)
    service.postprocessing()
    rows = service.submit(OUTPUT_PATH)

    survivor_count = sum(row["Survived"] for row in rows)
    print(f"선택한 알고리즘: {best.name}")
    print(f"제출 파일: {OUTPUT_PATH} ({len(rows)}행, 생존 예측 {survivor_count}명)")


if __name__ == "__main__":
    main()
