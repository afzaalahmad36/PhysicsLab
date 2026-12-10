import { SpringMassTheoryView, springMassTheoryMetadata } from "../../../../views/TheoryViews";

export const generateMetadata = () => springMassTheoryMetadata("en");

export default function Page() {
  return <SpringMassTheoryView locale="en" />;
}
