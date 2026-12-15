import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { WavesTheoryView, wavesTheoryMetadata } from "../../../../views/TheoryViews";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => wavesTheoryMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <WavesTheoryView locale={await localeOf(params)} />;
}
