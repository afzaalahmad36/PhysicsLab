import { ProjectileLabView, projectileLabMetadata } from "../../../../views/ProjectileLabView";

export const metadata = projectileLabMetadata("en");
export default function Page() {
  return <ProjectileLabView locale="en" />;
}
