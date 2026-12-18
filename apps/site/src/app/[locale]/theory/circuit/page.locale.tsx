import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { CircuitTheoryView, circuitTheoryMetadata } from "../../../../views/TheoryViews";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => circuitTheoryMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <CircuitTheoryView locale={await localeOf(params)} />;
}
