import { CatalogueSkeleton } from "@/components/catalogue/catalogue-view";

export default function LoadingShop() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="border-b border-ink/10 bg-paper">
        <div className="container-editorial py-12">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton mt-6 h-10 w-2/3 max-w-xl" />
        </div>
      </div>
      <span className="sr-only">Loading products</span>
      <CatalogueSkeleton />
    </div>
  );
}
