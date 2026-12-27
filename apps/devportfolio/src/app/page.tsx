import { Home } from "@/features/platform/home/Home";
import { getLocale } from "@/utils/locale";

export default async function Page() {
  return <Home locale={await getLocale()} />;
}
