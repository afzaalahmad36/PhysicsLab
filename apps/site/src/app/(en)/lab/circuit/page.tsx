import { CircuitLabView, circuitLabMetadata } from "../../../../views/CircuitLabView";

export const metadata = circuitLabMetadata("en");
export default function Page() {
  return <CircuitLabView locale="en" />;
}
