from typing import Literal

# 컬럼 처리 방법. 값은 프론트 HANDLING_METHODS와 일치해야 한다.
HandlingMethod = Literal[
    "keep",
    "drop",
    "fill_median",
    "fill_mode",
    "binning",
    "label_encoding",
    "one_hot_encoding",
    "extract_title",
    "clip_outliers",
]


class featureEntity:

    def __init__(self):
        pass

