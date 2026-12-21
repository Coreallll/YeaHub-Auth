import { generatePath, useLocation, useNavigate } from "react-router-dom";
import { useCreateSpecializationMutation } from "@/entities/specialization";
import { useGetSkillsQuery } from "@/features/Filters/api/skillsApi";
import SpecializationForm, { type SpecializationFormValues } from "@/features/SpecializationForm";
import { ROUTES } from "@/shared/config/routes";

export default function AdminSpecializationCreatePage() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const [create] = useCreateSpecializationMutation();
  const { currentData: skills, isError, refetch } = useGetSkillsQuery({});

  async function submit(values: SpecializationFormValues) {
    const result = await create({
      context: "PLATFORM",
      title: values.title.trim(),
      description: values.description.trim(),
      skillIds: values.skillIds,
      ...(values.image && { specializationImage: values.image.split(",")[1] ?? "" }),
    });
    if (result.error) {
      const status = "status" in result.error ? result.error.status : undefined;
      if (status === 409) {
        return { field: "title" as const, message: "Специализация с таким названием уже есть." };
      }
      return {
        field: "root" as const,
        message:
          status === 403
            ? "Нет доступа к созданию специализаций. Проверьте права и подтверждение почты."
            : "Не удалось создать специализацию. Попробуйте ещё раз.",
      };
    }

    const pathname = generatePath(ROUTES.adminSpecialization, { id: String(result.data.id) });
    navigate({ pathname, search }, { replace: true });
  }

  return (
    <SpecializationForm
      back={{ pathname: ROUTES.adminSpecializations, search }}
      skills={skills}
      retrySkills={isError ? refetch : undefined}
      onSave={submit}
    />
  );
}
