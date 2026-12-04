import { useRef, useState } from "react";
import type { Specialization } from "@/entities/specialization";
import useClickOutside from "@/shared/lib/useClickOutside";
import FilterIcon from "./filter.svg?react";
import styles from "./Specializations.module.css";

interface SpecializationFilterProps {
  items: Specialization[];
  isLoading: boolean;
  selectedIds: Set<string>;
  onChange: (ids: Set<string>) => void;
}

export default function SpecializationFilter({
  items,
  isLoading,
  selectedIds,
  onChange,
}: SpecializationFilterProps) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useClickOutside(panel, () => setOpen(false), trigger);

  function toggle(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  }

  return (
    <div
      className={styles.filter}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className={`${styles.filterControl} ${selectedIds.size ? styles.filterActive : ""}`}
        aria-label="Фильтр по специализациям"
        aria-expanded={open}
        title="Фильтр по специализациям"
        onClick={() => setOpen(!open)}
      >
        <FilterIcon aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={panel}
          className={styles.filterPanel}
        >
          <div className={styles.filterHeading}>
            <span>Специализации</span>
            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={() => onChange(new Set())}
              >
                Сбросить
              </button>
            )}
          </div>
          {isLoading && <p>Загрузка…</p>}
          <div className={styles.chips}>
            {[...items]
              .sort((a, b) => a.title.localeCompare(b.title, "ru"))
              .map((item) => {
                const id = String(item.id);
                const active = selectedIds.has(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    className={`${styles.chip} ${active ? styles.selectedChip : ""}`}
                    onClick={() => toggle(id)}
                  >
                    {item.imageSrc && (
                      <img
                        src={item.imageSrc}
                        alt=""
                        width="20"
                        height="20"
                      />
                    )}
                    {item.title}
                  </button>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
}
