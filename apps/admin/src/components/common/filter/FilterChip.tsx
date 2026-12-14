import { type Ref, useState } from "react";

import { Chip, MultiSelect, Select } from "@jects/jds";
// JDS에 Popover가 추가되면 그쪽으로 교체한다.
import { Popover } from "radix-ui";

import { toFilterValueArray } from "./normalizeFilterValues";
import type { FilterField, RawFilterValues } from "./types";

interface FilterChipProps {
  ref?: Ref<HTMLButtonElement>;
  field: FilterField;
  value: RawFilterValues[string];
  onChange: (value: RawFilterValues[string]) => void;
  onRemove: () => void;
  disabled: boolean;
}

export function FilterChip({ ref, field, value, onChange, onRemove, disabled }: FilterChipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = toFilterValueArray(value);
  const options = field.options.map((option) => ({
    value: String(option.value),
    label: option.label,
  }));

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setIsOpen(false);
  };

  return (
    <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
      {/* Chip은 ref를 안쪽 라벨 버튼에 연결하므로 팝오버 위치 기준은 칩 전체로 따로 지정한다. */}
      <Popover.Anchor asChild>
        <div className="inline-flex">
          <Popover.Trigger asChild>
            <Chip
              ref={ref}
              label={field.label}
              onRemove={onRemove}
              disabled={disabled}
              valueLabel={field.options
                .filter((option) => selected.includes(option.value))
                .map((option) => option.label)}
            />
          </Popover.Trigger>
        </div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-floated"
          // 포털로 드로어 밖에 렌더링되어 드로어의 스크롤 잠금에 막히므로, document에 닿기 전에 휠/터치 전파를 멈춘다.
          onWheel={(event) => {
            event.stopPropagation();
          }}
          onTouchMove={(event) => {
            event.stopPropagation();
          }}
        >
          {/* JDS는 문자열을 반환하며, Filter에서 normalizeFilterValues를 거쳐 원래 옵션 값으로 변환한다. */}
          {field.selectionMode === "single" ? (
            <Select
              width="200px"
              maxHeight="var(--radix-popover-content-available-height)"
              variant="control"
              options={options}
              value={selected.length > 0 ? String(selected[0]) : null}
              onChange={handleSelect}
            />
          ) : (
            <MultiSelect
              width="200px"
              maxHeight="var(--radix-popover-content-available-height)"
              variant="control"
              options={options}
              value={selected.map(String)}
              onChange={onChange}
            />
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
