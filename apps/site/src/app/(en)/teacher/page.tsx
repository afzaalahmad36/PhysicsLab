import type { Metadata } from "next";
import { AssignmentBuilder } from "../../../lib/assignment/AssignmentBuilder";
import { teacherT } from "../../../lib/i18n/teacher";
import { pageMetadata, pageTitle } from "../../../views/shared";
import { SiteFooter } from "../../../views/SiteFooter";
import { SiteHeader } from "../../../views/SiteHeader";

export const metadata: Metadata = pageMetadata(
  "en",
  pageTitle("en", teacherT("teacher.title")),
  "/teacher/",
);

export default function Page() {
  return (
    <>
      <SiteHeader locale="en" current="teacher" />
      <main className="narrow">
        <h1>{teacherT("teacher.title")}</h1>
        <AssignmentBuilder />
      </main>
      <SiteFooter locale="en" />
    </>
  );
}
