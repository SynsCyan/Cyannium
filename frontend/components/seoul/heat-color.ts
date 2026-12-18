type Rgb = [number, number, number];

/** 낮은 값(회색빛)에서 높은 값(진한 빨강)까지. 지도 색상과 같은 계열이다. */
export const HEAT_STOPS = ["#ebe3e2", "#e96a60", "#a80000"];
/** -1(파랑)에서 0(회색빛)을 지나 +1(빨강)까지 */
export const CORRELATION_STOPS = ["#1c5cab", "#86b6ef", ...HEAT_STOPS];

function toRgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

function luminance(rgb: Rgb) {
  const [r, g, b] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 0~1 비율에 맞는 칸 색과, 그 위에서 더 잘 보이는 글자색 */
export function heatStyle(ratio: number, stops: string[]) {
  const position = Math.min(Math.max(ratio, 0), 1) * (stops.length - 1);
  const index = Math.min(Math.floor(position), stops.length - 2);
  const from = toRgb(stops[index]);
  const to = toRgb(stops[index + 1]);
  const rgb = from.map((channel, i) =>
    Math.round(channel + (to[i] - channel) * (position - index))
  ) as Rgb;
  return {
    backgroundColor: `rgb(${rgb.join(", ")})`,
    // 명암비가 같아지는 지점(약 0.179)을 기준으로 검정과 흰색을 고른다.
    color: luminance(rgb) > 0.179 ? "#000000" : "#ffffff",
  };
}
