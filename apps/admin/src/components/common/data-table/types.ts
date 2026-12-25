import type { ReactNode } from "react";

import type { SkeletonRadius } from "@jects/jds";

interface ControlColumnMeta {
  cellType: "control";
}

interface TitleColumnMeta<TData> {
  cellType: "title";
  getDescription?: (row: TData) => ReactNode;
}

interface DataColumnSkeletonShape {
  width: number;
  /** 지정하면 글자 크기 대신 해당 높이로 그린다. 배지나 아이콘처럼 텍스트가 아닌 값에 사용한다. */
  height?: number;
  radius?: SkeletonRadius;
}

interface DataColumnMeta {
  cellType?: undefined;
  /** 로딩 중 해당 열의 셀에 표시할 Skeleton 모양이다. 생략하면 너비는 64, 높이는 글자 크기에 맞춰 그린다. */
  skeletonShape?: DataColumnSkeletonShape;
}

export type DataTableColumnMeta<TData> =
  | ControlColumnMeta
  | TitleColumnMeta<TData>
  | DataColumnMeta;

export interface DataTableReorderOptions<TData> {
  /**
   * 새 순서를 만드는 함수를 받는다. useState의 setter를 그대로 넘길 수 있다.
   */
  onReorder: (updater: (rows: TData[]) => TData[]) => void;
}
export interface DataTableRowClickOptions<TData> {
  onRowClick: (row: TData) => void;
  /** 생략하면 모든 행을 클릭할 수 있다. 체크박스 선택과 드래그는 제한하지 않는다. */
  canClick?: (row: TData) => boolean;
}

export interface DataTableMeta<TData> {
  reorder?: DataTableReorderOptions<TData>;
  rowClick?: DataTableRowClickOptions<TData>;
}
