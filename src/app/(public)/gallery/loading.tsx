import { CardGridSkeleton } from "@/components/ui/Skeletons";

export default function GalleryLoading() {
  return <CardGridSkeleton count={6} showFilters aspect="aspect-[5/4]" />;
}
