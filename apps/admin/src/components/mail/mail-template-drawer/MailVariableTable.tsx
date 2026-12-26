import { Table } from "@jects/jds";

import type { MailVariable } from "@/constants/mail";

interface MailVariableTableProps {
  title: string;
  variable: MailVariable;
}

export function MailVariableTable({ title, variable }: MailVariableTableProps) {
  return (
    <div className="flex flex-col gap-8">
      <h4 className="text-label-sm font-label-normal text-object-bolder">{title}</h4>
      <Table.Root className="w-full table-fixed border-separate border-spacing-0">
        <Table.Header>
          <Table.HeaderItem>키</Table.HeaderItem>
          <Table.HeaderItem>라벨</Table.HeaderItem>
          <Table.HeaderItem>설명</Table.HeaderItem>
          <Table.HeaderItem hasDivider={false}>실제 변환 예시</Table.HeaderItem>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.RowItem variant="label" className="break-all">
              {variable.key}
            </Table.RowItem>
            <Table.RowItem variant="label">{variable.label}</Table.RowItem>
            <Table.RowItem variant="label">{variable.description}</Table.RowItem>
            <Table.RowItem variant="label" hasDivider={false}>
              {variable.example}
            </Table.RowItem>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </div>
  );
}
