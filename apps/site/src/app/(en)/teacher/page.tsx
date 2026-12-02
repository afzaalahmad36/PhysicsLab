import type { Metadata } from "next";
import { AssignmentBuilder } from "../../../lib/assignment/AssignmentBuilder";
import { t } from "../../../lib/i18n";
import { teacherT } from "../../../lib/i18n/teacher";
import { pageMetadata, pageTitle } from "../../../views/shared";

export const metadata: Metadata = pageMetadata(
  "en",
  pageTitle("en", teacherT("teacher.title")),
  "/teacher/",
);

export default function Page() {
  return (
    <main>
      <h1>{teacherT("teacher.title")}</h1>
      <p>
        <a href="/">{t("app.title")}</a>
      </p>
      <AssignmentBuilder />
    </main>
  );
}
