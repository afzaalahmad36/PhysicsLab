import { RippleTheoryView, rippleTheoryMetadata } from "../../../../views/TheoryViews";

export const generateMetadata = () => rippleTheoryMetadata("en");

export default function Page() {
  return <RippleTheoryView locale="en" />;
}
