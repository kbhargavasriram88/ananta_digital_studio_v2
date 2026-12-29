export function SkeletonBox({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-shimmer rounded-xl ${className}`.trim()} />;
}

export function PageHeroSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading page header"
      className="relative overflow-x-clip border-b py-12 sm:py-16"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.7fr] lg:items-end">
          <div className="space-y-3">
            <SkeletonBox className="h-11 w-3/4 rounded-2xl sm:h-14" />
            <SkeletonBox className="h-10 w-1/2 rounded-2xl sm:h-12" />
          </div>
          <div className="space-y-2.5">
            <SkeletonBox className="h-4 w-full" />
            <SkeletonBox className="h-4 w-4/5" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading studio homepage">
      <section className="py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] xl:gap-16">
            <div className="space-y-5">
              <SkeletonBox className="h-8 w-52 rounded-full" />
              <div className="space-y-3">
                <SkeletonBox className="h-14 w-11/12 rounded-2xl sm:h-16" />
                <SkeletonBox className="h-14 w-3/4 rounded-2xl sm:h-16" />
              </div>
              <div className="space-y-2">
                <SkeletonBox className="h-4 w-full max-w-lg" />
                <SkeletonBox className="h-4 w-5/6 max-w-lg" />
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <SkeletonBox className="h-12 w-44 rounded-full" />
                <SkeletonBox className="h-12 w-44 rounded-full" />
              </div>
              <div className="grid grid-cols-3 gap-3 pt-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="glass-surface rounded-2xl border p-4">
                    <SkeletonBox className="h-8 w-16" />
                    <SkeletonBox className="mt-2 h-3.5 w-20" />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1.12fr_0.88fr]">
              <SkeletonBox className="min-h-[300px] rounded-3xl sm:min-h-[450px] lg:min-h-[520px]" />
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-1">
                <SkeletonBox className="aspect-[4/3] rounded-2xl sm:aspect-auto sm:min-h-[224px]" />
                <SkeletonBox className="aspect-[4/3] rounded-2xl sm:aspect-auto sm:min-h-[224px]" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass-surface overflow-hidden rounded-2xl border">
                <SkeletonBox className="aspect-[4/3] rounded-none" />
                <div className="space-y-3 p-6">
                  <SkeletonBox className="h-6 w-2/3" />
                  <SkeletonBox className="h-4 w-full" />
                  <SkeletonBox className="h-4 w-4/5" />
                  <SkeletonBox className="mt-2 h-9 w-32 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  showFilters = false,
  aspect = "aspect-[4/3]",
}: {
  count?: number;
  showFilters?: boolean;
  aspect?: string;
}) {
  return (
    <div aria-busy="true" aria-label="Loading content">
      <PageHeroSkeleton />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          {showFilters && (
            <div className="mb-8 flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <SkeletonBox key={i} className="h-11 w-24 rounded-full" />
              ))}
            </div>
          )}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="glass-surface overflow-hidden rounded-2xl border">
                <SkeletonBox className={`${aspect} rounded-none`} />
                <div className="space-y-3 p-6">
                  <SkeletonBox className="h-6 w-2/3" />
                  <SkeletonBox className="h-4 w-full" />
                  <SkeletonBox className="h-4 w-4/5" />
                  <div className="flex gap-2.5 pt-2">
                    <SkeletonBox className="h-10 w-32 rounded-full" />
                    <SkeletonBox className="h-10 w-28 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function PackagesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading packages">
      <PageHeroSkeleton />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass-surface flex flex-col rounded-3xl border p-8">
                <SkeletonBox className="h-6 w-32 rounded-full" />
                <SkeletonBox className="mt-4 h-8 w-3/4" />
                <SkeletonBox className="my-5 h-10 w-36" />
                <div className="mb-7 space-y-3">
                  {[0, 1, 2, 3].map((row) => (
                    <SkeletonBox key={row} className="h-4 w-full" />
                  ))}
                </div>
                <SkeletonBox className="mt-auto h-12 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function EnquiryFormSkeleton() {
  return (
    <div className="glass-surface rounded-2xl border p-7 sm:p-8" aria-busy="true" aria-label="Loading enquiry form">
      <SkeletonBox className="h-8 w-56" />
      <SkeletonBox className="mt-2 h-4 w-3/4" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <SkeletonBox className="h-11 w-full" />
        <SkeletonBox className="h-11 w-full" />
        <SkeletonBox className="h-11 w-full" />
        <SkeletonBox className="h-11 w-full" />
        <SkeletonBox className="h-11 w-full sm:col-span-2" />
        <SkeletonBox className="h-28 w-full sm:col-span-2" />
      </div>
      <SkeletonBox className="mt-6 h-12 w-48 rounded-full" />
    </div>
  );
}

export function ContactSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading contact page">
      <PageHeroSkeleton />
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid items-start gap-8 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="glass-surface rounded-2xl border p-7">
              <SkeletonBox className="h-8 w-44" />
              <div className="mt-5 grid gap-3.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <SkeletonBox key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            </div>
            <EnquiryFormSkeleton />
          </div>
          <div className="glass-surface mt-10 overflow-hidden rounded-3xl border">
            <div className="flex items-center justify-between gap-4 border-b px-6 py-5" style={{ borderColor: "var(--line)" }}>
              <div className="space-y-2">
                <SkeletonBox className="h-7 w-44" />
                <SkeletonBox className="h-4 w-60" />
              </div>
              <SkeletonBox className="h-10 w-40 rounded-full" />
            </div>
            <SkeletonBox className="h-[340px] w-full rounded-none sm:h-[420px]" />
          </div>
        </div>
      </section>
    </div>
  );
}

export function AboutSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading about page">
      <PageHeroSkeleton />
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <SkeletonBox className="aspect-[5/4] w-full rounded-3xl" />
            <div className="space-y-4">
              <SkeletonBox className="h-7 w-36 rounded-full" />
              <SkeletonBox className="h-12 w-11/12 rounded-2xl" />
              <SkeletonBox className="h-4 w-full" />
              <SkeletonBox className="h-4 w-5/6" />
              <div className="grid grid-cols-2 gap-4 pt-3">
                <SkeletonBox className="h-20 w-full rounded-2xl" />
                <SkeletonBox className="h-20 w-full rounded-2xl" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function AdminConsoleSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading admin console"
      className="flex min-h-screen"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <aside
        className="hidden w-64 shrink-0 flex-col gap-3 border-r p-5 lg:flex"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
      >
        <SkeletonBox className="mb-4 h-10 w-40 rounded-xl" />
        {Array.from({ length: 10 }).map((_, i) => (
          <SkeletonBox key={i} className="h-10 w-full rounded-xl" />
        ))}
      </aside>
      <div className="flex-1 p-5 sm:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2">
              <SkeletonBox className="h-9 w-56 rounded-xl" />
              <SkeletonBox className="h-4 w-72" />
            </div>
            <SkeletonBox className="h-10 w-36 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="glass-surface rounded-2xl border p-5">
                <SkeletonBox className="h-3.5 w-24" />
                <SkeletonBox className="mt-3 h-9 w-16" />
              </div>
            ))}
          </div>
          <div className="glass-surface rounded-2xl border p-6">
            <SkeletonBox className="mb-5 h-6 w-48" />
            <div className="space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <SkeletonBox key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
