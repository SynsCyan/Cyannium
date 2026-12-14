class Passenger:

    def __init__(self):
        self.passenger_id = None
        self.survived = None
        self.pclass = None
        self.name = None
        self.gender = None
        self.age = None
        self.sib_sp = None
        self.parch = None
        self.ticket = None
        self.fare = None
        self.cabin = None
        self.embarked = None

    def encode_gender(self):
        gender_codes = {"male": 1, "female": 2}
        if self.gender not in gender_codes:
            raise ValueError(f"알 수 없는 성별 값입니다: {self.gender}")
        return gender_codes[self.gender]

    def encode_embarked(self):
        embarked_codes = {"S": 1, "C": 2, "Q": 3}
        # 빈 값(None, "", NaN)은 최빈값 S로 채운다.
        if self.embarked is None or self.embarked == "" or self.embarked != self.embarked:
            self.embarked = "S"
        if self.embarked not in embarked_codes:
            raise ValueError(f"알 수 없는 탑승 항구 값입니다: {self.embarked}")
        return embarked_codes[self.embarked]

    def encode_fare(self):
        # 경계값은 train.csv 운임을 인원수 기준으로 3등분(qcut)한 값이다.
        # 빈 값(None, "", NaN)은 가장 싼 등급인 하 3으로 할당한다.
        if self.fare is None or self.fare == "" or self.fare != self.fare:
            return 3
        fare = float(self.fare)
        if fare <= 8.6625:
            return 3  # 하
        if fare <= 26.0:
            return 2  # 중
        return 1  # 상

    def encode_age(self):
        # 빈 값(None, "", NaN)은 나이 모름 0으로 구분한다.
        if self.age is None or self.age == "" or self.age != self.age:
            return 0
        age = float(self.age)
        if age <= 12:
            return 1  # 유아기
        if age <= 18:
            return 2  # 청소년기
        if age <= 39:
            return 3  # 청년
        if age <= 64:
            return 4  # 중년
        return 5  # 노년

    def extract_title(self):
        # 이름 형식 "성, 타이틀. 이름"에서 쉼표 뒤 첫 마침표 앞까지가 타이틀이다.
        try:
            return str(self.name).split(",", 1)[1].split(".", 1)[0].strip()
        except IndexError:
            raise ValueError(f"이름에서 타이틀을 찾을 수 없습니다: {self.name}")

    def encode_title(self):
        title_codes = {
            "Mr": 1,
            "Miss": 2, "Mlle": 2, "Ms": 2,
            "Mrs": 3, "Mme": 3,
            "Master": 4,
            "Rev": 5,  # 성직자
            "Dr": 6, "Col": 6, "Major": 6, "Capt": 6,  # 의사·박사·군인
            "Sir": 7, "Lady": 7, "the Countess": 7, "Don": 7, "Dona": 7, "Jonkheer": 7,  # 귀족
        }
        title = self.extract_title()
        if title not in title_codes:
            raise ValueError(f"알 수 없는 타이틀입니다: {title}")
        return title_codes[title]


