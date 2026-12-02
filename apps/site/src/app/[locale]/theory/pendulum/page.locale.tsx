import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { PendulumTheoryView, pendulumTheoryMetadata } from "../../../../views/TheoryViews";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => pendulumTheoryMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <PendulumTheoryView locale={await localeOf(params)} />;
}
