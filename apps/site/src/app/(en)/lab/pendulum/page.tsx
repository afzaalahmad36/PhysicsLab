import { PendulumLabView, pendulumLabMetadata } from "../../../../views/PendulumLabView";

export const metadata = pendulumLabMetadata("en");
export default function Page() {
  return <PendulumLabView locale="en" />;
}
