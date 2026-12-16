import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { RippleLabView, rippleLabMetadata } from "../../../../views/RippleLabView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => rippleLabMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <RippleLabView locale={await localeOf(params)} />;
}
