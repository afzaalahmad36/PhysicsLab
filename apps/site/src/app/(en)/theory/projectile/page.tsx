import { ProjectileTheoryView, projectileTheoryMetadata } from "../../../../views/TheoryViews";

export const generateMetadata = () => projectileTheoryMetadata("en");
export default function Page() {
  return <ProjectileTheoryView locale="en" />;
}
