import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";

export function FloatingWhatsApp({
  whatsappNumber,
  studioName,
}: {
  whatsappNumber: string;
  studioName: string;
}) {
  const digits = /^\d{8,15}$/.test(whatsappNumber) ? whatsappNumber : "919441974711";
  const href = `https://wa.me/${digits}?text=${encodeURIComponent(
    `Hello ${studioName}! I would like to enquire about photography, frames, or flex banners.`
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="floating-wa fixed bottom-4 right-4 z-20 grid h-13 w-13 place-items-center rounded-full border border-white/30 bg-[#25D366] text-white transition hover:scale-105 hover:bg-[#1ebe5a] sm:bottom-6 sm:right-6 sm:h-14 sm:w-14"
      style={{
        boxShadow: "0 0 22px rgba(37, 211, 102, 0.48), 0 8px 24px rgba(0, 0, 0, 0.25)",
      }}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
