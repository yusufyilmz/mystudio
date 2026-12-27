import { Skeleton } from "@mystudio/ui/skeleton";
import { StudioPage, type StudioPageProps } from "@mystudio/ui/studio";
export function StudioLoading({
  label,
  width,
}: {
  label: string;
  width?: StudioPageProps["width"];
}) {
  return (
    <StudioPage width={width}>
      <div aria-busy="true" className="grid gap-lg" role="status">
        <span className="sr-only">{label}</span>
        <Skeleton className="h-9 w-1/3" />
        <Skeleton className="h-36 w-full" />
      </div>
    </StudioPage>
  );
}
