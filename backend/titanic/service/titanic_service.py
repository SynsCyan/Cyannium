import csv
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class TitanicService():

    def __init__(self):
        pass

    def extract_train_data(self) -> dict[str, int | float]:
        # 반환 키는 프론트 DATA_SUMMARY의 key와 반드시 일치해야 한다.
        with (DATA_DIR / "train.csv").open("r", encoding="utf-8", newline="") as file:
            rows = list(csv.DictReader(file))
        with (DATA_DIR / "test.csv").open("r", encoding="utf-8", newline="") as file:
            test_count = sum(1 for _ in csv.DictReader(file))

        count = len(rows)
        survivor_count = sum(1 for row in rows if row.get("Survived") == "1")
        summary = {
            "count": count,
            "test_count": test_count,
            "survivor_count": survivor_count,
            "survival_rate": round(survivor_count * 100 / count, 1) if count else 0.0,
        }
        logger.info("Titanic data summary: %s", summary)
        return summary


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    TitanicService().extract_train_data()
