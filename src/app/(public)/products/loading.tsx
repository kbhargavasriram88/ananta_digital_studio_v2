import { CardGridSkeleton } from "@/components/ui/Skeletons";

export default function ProductsLoading() {
  return <CardGridSkeleton count={6} showFilters aspect="aspect-[4/3]" />;
}
