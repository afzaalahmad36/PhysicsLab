import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { PendulumLabView, pendulumLabMetadata } from "../../../../views/PendulumLabView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => pendulumLabMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <PendulumLabView locale={await localeOf(params)} />;
}
