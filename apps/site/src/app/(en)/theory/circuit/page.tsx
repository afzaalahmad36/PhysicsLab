import { CircuitTheoryView, circuitTheoryMetadata } from "../../../../views/TheoryViews";

export const generateMetadata = () => circuitTheoryMetadata("en");

export default function Page() {
  return <CircuitTheoryView locale="en" />;
}
