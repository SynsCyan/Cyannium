import csv
from pathlib import Path


class TitanicService():

    def __init__(self):
        pass

    def extract_train_data(self):
        train_csv_path = Path(__file__).resolve().parent.parent / "data" / "train.csv"
        with train_csv_path.open("r", encoding="utf-8", newline="") as file:
            train_data = list(csv.DictReader(file))

        print(f"train_data length: {len(train_data)}")
        return train_data

    def extract_test_data(self):
        test_csv_path = Path(__file__).resolve().parent.parent / "data" / "test.csv"
        with test_csv_path.open("r", encoding="utf-8", newline="") as file:
            test_data = list(csv.DictReader(file))

        print(f"test_data length: {len(test_data)}")
        return test_data


if __name__ == "__main__":
    service = TitanicService()
    service.extract_train_data()
