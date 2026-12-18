import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { CircuitLabView, circuitLabMetadata } from "../../../../views/CircuitLabView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => circuitLabMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <CircuitLabView locale={await localeOf(params)} />;
}
