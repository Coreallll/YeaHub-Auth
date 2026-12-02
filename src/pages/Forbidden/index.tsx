import { Link } from "react-router-dom";

export default function ForbiddenPage() {
  return (
    <section>
      <h1>403 — Доступ запрещён</h1>
      <p>Для этого раздела нужны права администратора.</p>
      <Link to="/">На главную</Link>
    </section>
  );
}
