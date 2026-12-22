import type { Metadata } from "next";
import { ProgramCatalog } from "@/components/ProgramCatalog";
import { getActivePrograms } from "@/lib/data";

export const metadata: Metadata = {
  title: "Program Wakaf",
  description:
    "Daftar program Wakaf Sosial dan Wakaf Produktif Nazhir Wakaf BIMAN Foundation lengkap dengan progres penghimpunan dan metrik dampak.",
};

export default async function ProgramListPage() {
  const programs = await getActivePrograms();

  return (
    <div>
      <section className="dawn-hero text-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F6C27F]">
            Nazhir Wakaf BIMAN Foundation
          </p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Program Wakaf Kami
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80">
            Pilih program Wakaf Sosial maupun Wakaf Produktif. Setiap dana wakaf yang masuk tercatat transparan dan disalurkan untuk kemaslahatan berkelanjutan.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12">
        <ProgramCatalog programs={programs} showFilter />
      </div>
    </div>
  );
}
