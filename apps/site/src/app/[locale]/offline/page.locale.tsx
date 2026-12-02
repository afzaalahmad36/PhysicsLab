import { generateLocaleParams, localeOf, type LocaleProps } from "../../../lib/locale-params";
import { OfflineView, offlineMetadata } from "../../../views/OfflineView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => offlineMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <OfflineView locale={await localeOf(params)} />;
}
