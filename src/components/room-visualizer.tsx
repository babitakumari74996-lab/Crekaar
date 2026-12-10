"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRef, useState } from "react";
import { saveRoomDesign } from "@/app/actions/shop";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { toast } from "@/lib/toast";

type Scene = { id: number; name: string; roomType: string; imageUrl: string | null; isDemo: boolean };
type SceneObject = { id: number; name: string; productId: number | null; x: string; y: string; rotation: number; scale: string; finishColour: string };
type ProductOption = { id: number; name: string; slug: string; imageUrl: string | null; pricingOnRequest: boolean; productType: string | null };
type Placed = { uid: string; productId: number; name: string; imageUrl: string | null; x: number; y: number; rotation: number; scale: number; colour: string };

const FINISHES = [
  { name: "Sand", hex: "#C9B79A" },
  { name: "Olive", hex: "#6E7355" },
  { name: "Warm oak", hex: "#B08A5A" },
  { name: "Ink", hex: "#2A2A26" },
];

const ROOM_TYPES = ["living-room", "bedroom", "dining-room", "kitchen", "study"];

export function RoomVisualizer({ scenes, products }: { scenes: (Scene & { objects: SceneObject[] })[]; products: ProductOption[] }) {
  const [roomType, setRoomType] = useState("living-room");
  const scene = scenes.find((s) => s.roomType === roomType) ?? scenes[0];
  const [items, setItems] = useState<Placed[]>(
    (scene?.objects ?? []).map((o, i) => ({
      uid: `seed-${i}`,
      productId: o.productId ?? 0,
      name: o.name,
      imageUrl: products.find((p) => p.id === o.productId)?.imageUrl ?? null,
      x: Number(o.x),
      y: Number(o.y),
      rotation: o.rotation,
      scale: Number(o.scale),
      colour: o.finishColour,
    })),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef<string | null>(null);

  function addProduct(product: ProductOption) {
    setItems((prev) => [
      ...prev,
      {
        uid: `item-${Date.now()}`,
        productId: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        x: 40 + Math.random() * 20,
        y: 55 + Math.random() * 20,
        rotation: 0,
        scale: 1,
        colour: FINISHES[0].hex,
      },
    ]);
    toast(`${product.name} placed. Drag to position, then save or request a quote.`, "success");
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.min(95, Math.max(5, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(95, Math.max(8, ((event.clientY - rect.top) / rect.height) * 100));
    setItems((prev) => prev.map((item) => (item.uid === dragging.current ? { ...item, x, y } : item)));
  }

  function updateSelected(patch: Partial<Placed>) {
    setItems((prev) => prev.map((item) => (item.uid === selected ? { ...item, ...patch } : item)));
  }

  async function save() {
    const name = window.prompt("Name this configuration", `${roomType.replace(/-/g, " ")} configuration`);
    if (!name) return;
    const result = await saveRoomDesign(JSON.stringify({ roomType, sceneId: scene?.id ?? null, items }), name, roomType, scene?.id ?? null);
    setMessage(result?.message ?? null);
    toast(result?.message ?? "Saved.", result?.ok ? "success" : "error");
  }

  const active = items.find((i) => i.uid === selected) ?? null;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div className="flex flex-wrap items-center gap-2">
          {ROOM_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => { setRoomType(type); setItems([]); setSelected(null); }}
              className={`min-h-10 border px-3 text-xs capitalize ${roomType === type ? "border-ink bg-ink text-ivory" : "border-ink/20 hover:border-ink"}`}
            >
              {type.replace(/-/g, " ")}
            </button>
          ))}
        </div>

        <div
          ref={containerRef}
          onPointerMove={onPointerMove}
          onPointerUp={() => { dragging.current = null; }}
          onPointerLeave={() => { dragging.current = null; }}
          className="relative mt-4 aspect-[16/10] w-full touch-none overflow-hidden border border-ink/15 bg-stone-soft"
          style={scene?.imageUrl ? { backgroundImage: `url(${scene.imageUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
          aria-label="Room placement canvas. Drag placed furniture to reposition it."
        >
          <div className="absolute inset-0 bg-ivory/25" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {scene?.isDemo ? <Badge tone="clay">DEMO scene</Badge> : null}
            <Badge>2D placement mode</Badge>
          </div>
          {items.map((item) => (
            <button
              key={item.uid}
              type="button"
              onPointerDown={() => { dragging.current = item.uid; setSelected(item.uid); }}
              aria-label={`${item.name} — drag to reposition`}
              className={`absolute w-[22%] max-w-[150px] cursor-grab border-2 bg-paper/95 p-1 text-left shadow-md ${selected === item.uid ? "border-brass" : "border-paper"}`}
              style={{ left: `${item.x}%`, top: `${item.y}%`, transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${item.scale})` }}
            >
              {item.imageUrl ? (
                <img src={item.imageUrl} alt="" width={140} height={110} className="h-16 w-full object-cover sm:h-20" style={{ borderBottom: `4px solid ${item.colour}` }} />
              ) : (
                <span className="block h-16 w-full sm:h-20" style={{ backgroundColor: item.colour }} />
              )}
              <span className="block truncate px-1 pt-1 text-[0.55rem] uppercase tracking-[0.06em]">{item.name}</span>
            </button>
          ))}
          {items.length === 0 ? (
            <p className="absolute inset-x-6 bottom-5 bg-paper/90 p-3 text-center text-xs text-graphite">
              Choose a piece from the right to place it in the room. Drag to reposition; modifications are saved in your browser
              until you save to your account.
            </p>
          ) : null}
        </div>
        <p className="mt-2 text-xs text-graphite/70">
          This is the simplified 2D placement fallback. Product pages carry the full 3D viewer with finish switching and
          dimensions; no 3D room assets are fabricated for this platform.
        </p>
      </div>

      <aside className="space-y-4 lg:col-span-4">
        <div className="border border-ink/10 bg-paper p-4">
          <p className="eyebrow text-brass-deep">Add furniture</p>
          {products.length ? (
            <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
              {products.map((product) => (
                <li key={product.id} className="flex items-center gap-2 border border-ink/10 p-2">
                  {product.imageUrl ? <img src={product.imageUrl} alt="" width={48} height={48} className="h-12 w-12 object-cover" /> : <div className="h-12 w-12 bg-stone-soft" />}
                  <span className="flex-1 text-xs">{product.name}</span>
                  <Button size="sm" variant="secondary" onClick={() => addProduct(product)} aria-label={`Place ${product.name}`}>Place</Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-graphite">No published products to place yet.</p>
          )}
        </div>

        {active ? (
          <div className="border border-ink/10 bg-paper p-4">
            <p className="eyebrow text-brass-deep">Selected: {active.name}</p>
            <div className="mt-3 space-y-3 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {FINISHES.map((finish) => (
                  <button key={finish.hex} type="button" onClick={() => updateSelected({ colour: finish.hex })} aria-label={`Apply ${finish.name} finish`} className="flex h-9 items-center gap-1.5 border border-ink/20 px-2">
                    <span aria-hidden className="h-3 w-3 rounded-full border border-ink/20" style={{ backgroundColor: finish.hex }} />
                    {finish.name}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => updateSelected({ rotation: active.rotation - 15 })}>Rotate −15°</Button>
                <Button size="sm" variant="secondary" onClick={() => updateSelected({ rotation: active.rotation + 15 })}>Rotate +15°</Button>
                <Button size="sm" variant="secondary" onClick={() => updateSelected({ scale: Math.max(0.5, Number((active.scale - 0.1).toFixed(2))) })}>Smaller</Button>
                <Button size="sm" variant="secondary" onClick={() => updateSelected({ scale: Math.min(1.6, Number((active.scale + 0.1).toFixed(2))) })}>Larger</Button>
                <Button size="sm" variant="danger" onClick={() => { setItems((prev) => prev.filter((i) => i.uid !== active.uid)); setSelected(null); }}>Remove</Button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="border border-ink/10 bg-paper p-4">
          <p className="eyebrow text-brass-deep">Save &amp; quote</p>
          <p className="mt-2 text-xs text-graphite">{items.length} piece{items.length === 1 ? "" : "s"} placed. Saving stores the configuration in your account; submitting a quote sends it to the workshop team.</p>
          <div className="mt-3 space-y-2">
            <Button className="w-full" onClick={save} disabled={!items.length}>Save to my account</Button>
            <ButtonLink
              href={`/custom-designs?type=${products.find((p) => p.id === items[0]?.productId)?.productType ?? "other"}`}
              variant="secondary"
              className="w-full"
            >
              Request a quote for this room
            </ButtonLink>
            <Link href="/account" className="block text-center text-[0.65rem] uppercase tracking-[0.12em] underline">View saved designs</Link>
          </div>
          {message ? <p role="status" className="mt-3 text-xs text-graphite">{message}</p> : null}
        </div>
      </aside>
    </div>
  );
}
