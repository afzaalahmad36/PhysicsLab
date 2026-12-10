import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { SpringMassLabView, springMassLabMetadata } from "../../../../views/SpringMassLabView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => springMassLabMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <SpringMassLabView locale={await localeOf(params)} />;
}
