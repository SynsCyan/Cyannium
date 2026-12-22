from spokes.workspace.titanic.use_cases.interactors.titanic_interactor import TitanicInteractor


class TestTitanic:
    def test_titanic(self):
        """전처리 후 알고리즘별 교차 검증 정확도까지만 확인한다."""
        service = TitanicInteractor()
        service.preprocess()
        scores = service.learning()

        for name, accuracy in sorted(
            scores.items(), key=lambda item: item[1], reverse=True
        ):
            print(f"{name}: {accuracy:.4f}")

        assert set(scores) == {strategy.name for strategy in service.strategies}
        # 전원 사망으로 예측했을 때의 정확도보다는 높아야 한다.
        baseline = 1 - service.label.mean()
        assert all(baseline < accuracy <= 1 for accuracy in scores.values())
        # 예측·제출 단계는 실행하지 않는다.
        assert service.predictions is None
