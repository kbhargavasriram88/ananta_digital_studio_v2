import { CtaBanner } from "@/components/public/CtaBanner";
import { GalleryExplorer } from "@/components/public/GalleryExplorer";
import { PageHero } from "@/components/public/PageHero";
import { Reveal } from "@/components/public/Reveal";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);

  return (
    <>
      <PageHero
        lang={lang}
        titleEn="The gallery"
        titleTe="గ్యాలరీ"
        subtitleEn="Explore photographs and cinematic video highlights curated by occasion."
        subtitleTe="వేడుకల వారీగా ఫోటోలు మరియు సినిమాటిక్ వీడియో హైలైట్స్‌ను చూడండి."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <GalleryExplorer items={catalog.gallery} lang={lang} showFilters />
          </Reveal>
        </div>
      </section>

      <CtaBanner lang={lang} />
    </>
  );
}
