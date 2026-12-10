import { SpringMassLabView, springMassLabMetadata } from "../../../../views/SpringMassLabView";

export const metadata = springMassLabMetadata("en");
export default function Page() {
  return <SpringMassLabView locale="en" />;
}
