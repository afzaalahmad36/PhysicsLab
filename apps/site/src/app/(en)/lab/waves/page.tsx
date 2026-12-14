import { WavesLabView, wavesLabMetadata } from "../../../../views/WavesLabView";

export const metadata = wavesLabMetadata("en");
export default function Page() {
  return <WavesLabView locale="en" />;
}
