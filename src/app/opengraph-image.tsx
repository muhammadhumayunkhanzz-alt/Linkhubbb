import { renderBrandOgCard } from "@/lib/og";

export const alt = "Linkhub — One link. Your whole world.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderBrandOgCard();
}
