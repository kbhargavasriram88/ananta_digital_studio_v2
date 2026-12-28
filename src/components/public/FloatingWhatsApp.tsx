import { MessageCircle } from "lucide-react";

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
      className="floating-wa fixed bottom-4 right-4 z-20 grid h-12 w-12 place-items-center rounded-full bg-[#246747] text-white shadow-lg transition hover:scale-105 hover:bg-[#19583b] sm:bottom-6 sm:right-6 sm:h-13 sm:w-13"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
