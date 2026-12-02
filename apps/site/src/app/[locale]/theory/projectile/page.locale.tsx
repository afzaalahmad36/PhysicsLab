import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { ProjectileTheoryView, projectileTheoryMetadata } from "../../../../views/TheoryViews";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => projectileTheoryMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <ProjectileTheoryView locale={await localeOf(params)} />;
}
