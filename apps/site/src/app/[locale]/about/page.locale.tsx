import { generateLocaleParams, localeOf, type LocaleProps } from "../../../lib/locale-params";
import { AboutView, aboutMetadata } from "../../../views/AboutView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => aboutMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <AboutView locale={await localeOf(params)} />;
}
