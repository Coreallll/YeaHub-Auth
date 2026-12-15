export default function OptionalIcon({ src }: { src: string | null }) {
  if (!src) return null;

  return (
    <img
      key={src}
      src={src}
      alt=""
      width="20"
      height="20"
      onError={(event) => {
        event.currentTarget.hidden = true;
      }}
    />
  );
}
