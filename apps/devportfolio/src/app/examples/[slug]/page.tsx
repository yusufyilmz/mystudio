import { notFound } from "next/navigation";

import { getExample } from "@/config/home/examples";
import { ExampleView } from "@/features/platform/home/ExampleView";
import { previewWebsite } from "@/features/portfolio/editor/preview";
import { getLocale } from "@/utils/locale";

export default async function ExamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const item = getExample((await params).slug);
  if (!item) notFound();
  const locale = await getLocale();
  const home = locale === "tr" ? "/tr" : "/";
  return (
    <ExampleView
      appearance={item.profile.appearance}
      examplesHref={`${home}#examples`}
      locale={locale}
      pdfHref={`${item.href}/cv.pdf`}
      preview={previewWebsite(item.profile, item.href.slice(1), true)}
      startHref={`/start?layout=${item.type}&lang=${locale}`}
    />
  );
}
