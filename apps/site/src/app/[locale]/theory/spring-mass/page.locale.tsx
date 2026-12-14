import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { SpringMassTheoryView, springMassTheoryMetadata } from "../../../../views/TheoryViews";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => springMassTheoryMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <SpringMassTheoryView locale={await localeOf(params)} />;
}
