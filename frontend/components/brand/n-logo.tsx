import Image from "next/image";

// 시안늄 N 로고. 원본 아이콘 그림(public/logo/n-mark.png)을 비율 그대로 보여 준다.
// 크기는 className의 높이(h-8 등)로 정하고, 너비는 w-auto로 비율에 맞춘다.
export const N_MARK_WIDTH = 384;
export const N_MARK_HEIGHT = 549;

export default function NLogo({
  className = "h-8 w-auto",
  title,
  priority = false,
}: {
  className?: string;
  title?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/logo/n-mark.png"
      alt={title ?? ""}
      width={N_MARK_WIDTH}
      height={N_MARK_HEIGHT}
      priority={priority}
      className={className}
    />
  );
}
