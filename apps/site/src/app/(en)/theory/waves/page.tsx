import { WavesTheoryView, wavesTheoryMetadata } from "../../../../views/TheoryViews";

export const generateMetadata = () => wavesTheoryMetadata("en");

export default function Page() {
  return <WavesTheoryView locale="en" />;
}
