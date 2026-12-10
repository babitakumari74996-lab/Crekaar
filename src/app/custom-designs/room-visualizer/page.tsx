import type { Metadata } from "next";
import { RoomVisualizer } from "@/components/room-visualizer";
import { Breadcrumbs } from "@/components/ui";
import { getCatalogue, getRoomScenes } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Room visualiser",
  description: "Place Crekaar furniture in a room scene, switch finishes and send the layout with a custom quote request.",
  alternates: { canonical: "/custom-designs/room-visualizer" },
};

export default async function RoomVisualizerPage() {
  const settings = await getSettings();
  const includeDemo = settings.demo_mode === "true";
  const [scenes, catalogue] = await Promise.all([getRoomScenes(includeDemo), getCatalogue({ pageSize: 12, includeDemo })]);
  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Custom designs", href: "/custom-designs" }, { label: "Room visualiser" }]} />
      <h1 className="mt-6 text-[clamp(2rem,4vw,3rem)]">Room visualiser</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-graphite">
        A working layout tool, not a rendered promise. Place pieces, adjust finish and scale, save the configuration to your
        account and send it with a quote request. Demo scenes are labelled; mobile uses the simplified 2D placement fallback.
      </p>
      <div className="mt-8">
        <RoomVisualizer
          scenes={scenes.map((scene) => ({
            id: scene.id,
            name: scene.name,
            roomType: scene.roomType,
            imageUrl: scene.imageUrl,
            isDemo: scene.isDemo,
            objects: scene.objects.map((o) => ({
              id: o.id,
              name: o.name,
              productId: o.productId,
              x: o.x,
              y: o.y,
              rotation: o.rotation,
              scale: o.scale,
              finishColour: o.finishColour,
            })),
          }))}
          products={catalogue.items.map((item) => ({
            id: item.id,
            name: item.name,
            slug: item.slug,
            imageUrl: item.images[0]?.url ?? null,
            pricingOnRequest: item.pricingOnRequest,
            productType: item.productType,
          }))}
        />
      </div>
    </div>
  );
}
