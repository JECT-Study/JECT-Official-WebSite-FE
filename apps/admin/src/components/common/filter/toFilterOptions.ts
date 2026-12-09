/** 라벨 객체의 키를 옵션 값으로 사용한다. 키의 리터럴 타입을 유지해야 `FilterValues`가 필드별 값 타입을 추론한다. */
export function toFilterOptions<TValue extends string>(labels: Record<TValue, string>) {
  return (Object.keys(labels) as TValue[]).map((value) => ({ value, label: labels[value] }));
}
