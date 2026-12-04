import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import type { SpecializationListItem } from "@/entities/specialization";
import { useGetSkillsQuery } from "@/features/Filters/api/skillsApi";
import placeholder from "@/shared/assets/images/itemCardPlaceholder.png";
import styles from "./Specializations.module.css";

function SpecializationSkills({ specializationId, expanded }: { specializationId: number; expanded: boolean }) {
  const { currentData, isError, refetch } = useGetSkillsQuery({});
  if (!currentData) {
    return isError ? (
      <button className={styles.toggle} onClick={refetch}>Загрузить навыки ещё раз</button>
    ) : "Загрузка…";
  }

  const related = currentData.filter((skill) => skill.specializations.some(({ id }) => id === specializationId));
  if (!related.length) return "—";

  return (
    <ul className={styles.skills}>
      {(expanded ? related : related.slice(0, 4)).map((skill) => (
        <li key={skill.id}>
          {skill.imageSrc && <img src={skill.imageSrc} alt="" width="20" height="20" />}
          {skill.title}
        </li>
      ))}
    </ul>
  );
}

const columns: ColumnDef<SpecializationListItem>[] = [
  {
    accessorKey: "imageSrc",
    header: "Картинка",
    cell: ({ row }) => (
      <img className={styles.thumbnail} src={row.original.imageSrc || placeholder} alt="" />
    ),
  },
  {
    accessorKey: "title",
    header: "Название",
    cell: ({ row }) => (
      <>
        {row.original.title}
        <button type="button" className={styles.toggle} aria-expanded={row.getIsExpanded()} onClick={row.getToggleExpandedHandler()}>
          {row.getIsExpanded() ? "Свернуть" : "Развернуть"}
        </button>
      </>
    ),
  },
  {
    accessorKey: "description",
    header: "Описание",
    cell: ({ row }) => (
      <p className={row.getIsExpanded() ? undefined : styles.excerpt}>{row.original.description || "—"}</p>
    ),
  },
  {
    id: "skills",
    header: "Навыки",
    cell: ({ row }) => <SpecializationSkills specializationId={row.original.id} expanded={row.getIsExpanded()} />,
  },
];

export default function SpecializationsTable({ items }: { items: SpecializationListItem[] }) {
  const table = useReactTable({
    columns,
    data: items,
    getRowId: (item) => String(item.id),
    getCoreRowModel: getCoreRowModel(),
    getRowCanExpand: () => true,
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
