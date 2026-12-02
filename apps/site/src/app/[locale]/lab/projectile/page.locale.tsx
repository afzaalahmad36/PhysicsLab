import { generateLocaleParams, localeOf, type LocaleProps } from "../../../../lib/locale-params";
import { ProjectileLabView, projectileLabMetadata } from "../../../../views/ProjectileLabView";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const generateMetadata = async ({ params }: LocaleProps) => projectileLabMetadata(await localeOf(params));
export default async function Page({ params }: LocaleProps) {
  return <ProjectileLabView locale={await localeOf(params)} />;
}
