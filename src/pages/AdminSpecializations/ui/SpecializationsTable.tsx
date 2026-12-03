import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import type { SpecializationListItem } from "@/entities/specialization";
import placeholder from "@/shared/assets/images/itemCardPlaceholder.png";
import styles from "./Specializations.module.css";

const dateFormat = new Intl.DateTimeFormat("ru-RU");
const columns: ColumnDef<SpecializationListItem>[] = [
  {
    accessorKey: "imageSrc",
    header: "Картинка",
    cell: ({ row }) => (
      <img className={styles.thumbnail} src={row.original.imageSrc || placeholder} alt="" />
    ),
  },
  { accessorKey: "title", header: "Название" },
  {
    id: "author",
    header: "Автор",
    accessorFn: (item) => item.createdBy?.username || "—",
  },
  {
    accessorKey: "createdAt",
    header: "Дата создания",
    cell: ({ row }) => {
      const { createdAt } = row.original;
      const timestamp = Date.parse(createdAt);
      return Number.isNaN(timestamp) ? "—" : <time dateTime={createdAt}>{dateFormat.format(timestamp)}</time>;
    },
  },
];

export default function SpecializationsTable({ items }: { items: SpecializationListItem[] }) {
  const table = useReactTable({
    columns,
    data: items,
    getRowId: (item) => String(item.id),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  return (
    <div className={styles.scroll}>
      <table className={styles.table} aria-label="Список специализаций">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th scope="col" key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
