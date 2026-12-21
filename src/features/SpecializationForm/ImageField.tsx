import gallery from "@/shared/assets/icons/gallery.svg";
import styles from "./SpecializationForm.module.css";

interface ImageFieldProps {
  value: string;
  onChange: (value: string) => void;
  onPending: (pending: boolean) => void;
  disabled: boolean;
  error: string;
  setError: (message: string) => void;
}

export default function ImageField({
  value,
  onChange,
  onPending,
  disabled,
  error,
  setError,
}: ImageFieldProps) {
  async function select(file?: File) {
    if (!file || disabled) return;
    if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 150 * 1024) {
      setError("Выберите JPG или PNG размером до 150 КБ.");
      return;
    }

    onPending(true);
    setError("");
    try {
      const src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const image = new Image();
      image.src = src;
      await image.decode();
      if (image.naturalWidth !== image.naturalHeight) {
        setError("Изображение должно быть квадратным.");
        return;
      }
      onChange(src);
    } catch {
      setError("Не удалось прочитать изображение.");
    } finally {
      onPending(false);
    }
  }

  return (
    <div>
      <div className={styles.upload}>
        {value && (
          <div className={styles.preview}>
            <img
              src={value}
              alt="Предпросмотр картинки"
            />
            <button
              type="button"
              onClick={() => {
                onChange("");
                setError("");
              }}
            >
              Удалить картинку
            </button>
          </div>
        )}
        <label
          className={value ? styles.replace : styles.drop}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void select(event.dataTransfer.files[0]);
          }}
        >
          <input
            type="file"
            accept="image/jpeg,image/png"
            onChange={(event) => {
              void select(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          {value ? (
            "Изменить"
          ) : (
            <>
              <img
                src={gallery}
                alt=""
              />
              <span>
                <strong>Выбрать картинку</strong> или перетащи сюда картинку
              </span>
              <span>JPG, PNG, JPEG до 150 КБ</span>
              <span>Только квадратные картинки, рекомендуем 800 × 800 px</span>
            </>
          )}
        </label>
      </div>
      {error && (
        <p className={styles.error}>
          {error}{" "}
          <button
            type="button"
            className={styles.retry}
            onClick={() => setError("")}
          >
            {value ? "Оставить прежнюю картинку" : "Продолжить без картинки"}
          </button>
        </p>
      )}
    </div>
  );
}
