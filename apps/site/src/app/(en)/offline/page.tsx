import { OfflineView, offlineMetadata } from "../../../views/OfflineView";

export const metadata = offlineMetadata("en");
export default function Page() {
  return <OfflineView locale="en" />;
}
