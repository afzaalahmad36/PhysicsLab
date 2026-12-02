import { PendulumTheoryView, pendulumTheoryMetadata } from "../../../../views/TheoryViews";

export const generateMetadata = () => pendulumTheoryMetadata("en");
export default function Page() {
  return <PendulumTheoryView locale="en" />;
}
