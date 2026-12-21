import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "@/shared/config/routes";
import {
  useGetSpecializationsPageQuery,
  useGetSpecializationsQuery,
} from "@/entities/specialization";
import { usePagination } from "@/shared/lib/usePagination";
import { Pagination } from "@/shared/ui/Pagination";
import Search from "@/shared/ui/Search/Search";
import { useUrlParams } from "@/shared/hooks/useUrlParams";
import SpecializationFilter from "./ui/SpecializationFilter";
import SpecializationsTable from "./ui/SpecializationsTable";
import styles from "./ui/Specializations.module.css";

const pageSize = 5;

export default function AdminSpecializationsPage() {
  const location = useLocation();
  const { searchParams, setSearchParams } = useUrlParams();
  const title = searchParams.get("search")?.trim();
  const selectedIds = new Set(searchParams.getAll("specializationId").filter(Boolean));
  const hasSelection = selectedIds.size > 0;
  const { currentPage, changePage, handlePrevPage, handleNextPage } = usePagination();
  const catalog = useGetSpecializationsQuery();
  const page = useGetSpecializationsPageQuery(
    {
      page: currentPage,
      limit: pageSize,
      ...(title && { title }),
    },
    { skip: hasSelection },
  );
  const search = title?.toLowerCase() ?? "";
  const matches = hasSelection
    ? catalog.data?.filter(
        (item) => selectedIds.has(String(item.id)) && item.title.toLowerCase().includes(search),
      )
    : undefined;
  const start = (currentPage - 1) * pageSize;
  const items = hasSelection ? matches?.slice(start, start + pageSize) : page.currentData?.data;
  const totalPages = hasSelection
    ? Math.ceil((matches?.length ?? 0) / pageSize)
    : page.currentData
      ? Math.ceil(page.currentData.total / page.currentData.limit)
      : 0;
  const { isError, refetch } = hasSelection ? catalog : page;

  function changeSelection(ids: Set<string>) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("specializationId");
      for (const id of ids) next.append("specializationId", id);
      next.delete("authorId");
      next.delete("page");
      return next;
    });
  }

  return (
    <section className={styles.page}>
      <div className={styles.heading}>
        <h1>Специализации</h1>
        <Link className={styles.create} to={{ pathname: ROUTES.adminSpecializationCreate, search: location.search }}>
          Создать специализацию
        </Link>
      </div>
      <div className={styles.card}>
        <div className={styles.toolbar}>
          <SpecializationFilter
            items={catalog.data ?? []}
            isLoading={catalog.isLoading}
            selectedIds={selectedIds}
            onChange={changeSelection}
          />
          <div className={styles.search}>
            <Search placeholder="Поиск по названию" />
          </div>
        </div>
        {catalog.isError && !hasSelection && (
          <div className={styles.message}>
            Не удалось загрузить список для фильтра.
            <button
              type="button"
              onClick={catalog.refetch}
            >
              Повторить запрос
            </button>
          </div>
        )}
        {isError ? (
          <div className={styles.message}>
            Не удалось загрузить специализации.
            <button
              type="button"
              onClick={refetch}
            >
              Повторить запрос
            </button>
          </div>
        ) : !items ? (
          <p className={styles.message}>Загружаем специализации…</p>
        ) : items.length === 0 ? (
          <div className={styles.message}>
            {currentPage > 1 ? (
              <>
                На этой странице нет специализаций.
                <button
                  type="button"
                  onClick={() => changePage(1)}
                >
                  На первую страницу
                </button>
              </>
            ) : title || hasSelection ? (
              "По вашему запросу ничего не найдено."
            ) : (
              "Специализаций пока нет."
            )}
          </div>
        ) : (
          <>
            <SpecializationsTable items={items} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              handleNextPage={handleNextPage}
              handlePrevPage={handlePrevPage}
              handlePageClick={changePage}
            />
          </>
        )}
      </div>
    </section>
  );
}
