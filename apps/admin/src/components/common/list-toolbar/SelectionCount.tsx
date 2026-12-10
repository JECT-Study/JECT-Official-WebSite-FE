interface SelectionCountProps {
  count: number;
}

export function SelectionCount({ count }: SelectionCountProps) {
  return <p className="text-label-md font-label-normal text-accent-neutral">{count}개 선택됨</p>;
}
