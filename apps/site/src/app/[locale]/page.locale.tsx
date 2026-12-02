import { generateLocaleParams, localeOf, type LocaleProps } from "../../lib/locale-params";
import { HomeView, homeMetadata } from "../../views/HomeView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => homeMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <HomeView locale={await localeOf(params)} />;
}
