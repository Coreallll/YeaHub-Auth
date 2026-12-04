import { useGetSpecializationsPageQuery } from "@/entities/specialization";
import { usePagination } from "@/shared/lib/usePagination";
import { Pagination } from "@/shared/ui/Pagination";
import Search from "@/shared/ui/Search/Search";
import { useSearchParams } from "react-router-dom";
import SpecializationsTable from "./ui/SpecializationsTable";
import styles from "./ui/Specializations.module.css";

const pageSize = 5;

export default function AdminSpecializationsPage() {
  const [params] = useSearchParams();
  const title = params.get("search")?.trim();
  const { currentPage, changePage, handlePrevPage, handleNextPage } = usePagination();
  const { currentData, isError, refetch } = useGetSpecializationsPageQuery({
    page: currentPage,
    limit: pageSize,
    ...(title && { title }),
  });
  const totalPages = currentData ? Math.ceil(currentData.total / currentData.limit) : 0;

  return (
    <section className={styles.page}>
      <h1>Специализации</h1>
      <div className={styles.card}>
        <div className={styles.search}>
          <Search placeholder="Поиск по названию" />
        </div>
        {isError ? (
          <div className={styles.message}>
            Не удалось загрузить специализации.
            <button type="button" onClick={refetch}>Повторить запрос</button>
          </div>
        ) : !currentData ? (
          <p className={styles.message}>Загружаем специализации…</p>
        ) : currentData.data.length === 0 ? (
          <div className={styles.message}>
            {currentPage > 1 ? (
              <>
                На этой странице нет специализаций.
                <button type="button" onClick={() => changePage(1)}>На первую страницу</button>
              </>
            ) : title ? "По вашему запросу ничего не найдено." : "Специализаций пока нет."}
          </div>
        ) : (
          <>
            <SpecializationsTable items={currentData.data} />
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
