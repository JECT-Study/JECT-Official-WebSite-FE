import { Skeleton } from "@jects/jds";

interface TextSkeletonProps {
  width: number | string;
}

/** 텍스트 요소 안에 두면 그 요소의 글자 크기에 비례한 높이로 줄 높이 안에 놓인다. */
export function TextSkeleton({ width }: TextSkeletonProps) {
  return (
    <Skeleton
      width={width}
      height="1.2em"
      radius="4"
      className="inline-block max-w-full align-text-bottom"
    />
  );
}
