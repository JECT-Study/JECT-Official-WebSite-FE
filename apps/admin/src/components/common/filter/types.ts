/**
 * 서버에 그대로 보내는 값. 기수나 모집 공고처럼 id로 거르는 필터는 숫자다.
 * 같은 필드 안에서 `1`과 `"1"`을 다른 옵션으로 두지 않는다. JDS 연동에서 둘을 구분하지 못한다.
 */
export type FilterOptionValue = string | number;

export interface FilterOption {
  value: FilterOptionValue;
  label: string;
}

interface FilterFieldBase<TId extends string> {
  /** 칩 순서가 `FilterValues`의 키 순서를 따르므로 `"1"`처럼 정수 형태의 문자열을 쓰지 않는다. */
  id: TId;
  label: string;
  options: readonly FilterOption[];
}

export interface MultipleFilterField<TId extends string = string> extends FilterFieldBase<TId> {
  selectionMode?: "multiple";
}

export interface SingleFilterField<TId extends string = string> extends FilterFieldBase<TId> {
  selectionMode: "single";
}

export type FilterField<TId extends string = string> =
  | MultipleFilterField<TId>
  | SingleFilterField<TId>;

type FilterFieldValue<TField extends FilterField> = TField extends SingleFilterField
  ? TField["options"][number]["value"] | null
  : TField["options"][number]["value"][];

/**
 * 필터별로 선택한 옵션 값. 키가 존재하면 칩을 표시하고, `null`과 빈 배열은 선택한 값이 없는 상태를 의미한다.
 * 서버 요청과 쿼리 키를 만들 때는 `null`과 빈 배열을 제외한다.
 * 필드 배열을 `as const`로 선언해야 필드 ID에 따라 값 타입이 구분된다. 그렇지 않으면 모든 필드가 같은 타입으로 처리된다.
 */
export type FilterValues<TFields extends readonly FilterField[] = MultipleFilterField[]> =
  string extends TFields[number]["id"]
    ? Record<string, FilterFieldValue<TFields[number]>>
    : { [TField in TFields[number] as TField["id"]]?: FilterFieldValue<TField> };

/** `normalizeFilterValues`를 적용하기 전의 값. 옵션 값은 문자열일 수 있고, 단일 선택 필드에도 배열이 전달될 수 있다. */
export type RawFilterValues = Record<
  string,
  FilterOptionValue | FilterOptionValue[] | null | undefined
>;
