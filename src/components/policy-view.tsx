import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, ButtonLink, EmptyState } from "@/components/ui";
import { POLICY_LINKS } from "@/lib/content";
import { getPolicy } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export async function PolicyView({ slug }: { slug: string }) {
  const policy = await getPolicy(slug);
  return (
    <div className="container-editorial py-10 md:py-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: policy?.title ?? "Policy" }]} />
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <article className="lg:col-span-8">
          <h1 className="text-[clamp(2rem,4vw,3rem)]">{policy?.title ?? "Policy"}</h1>
          {policy ? (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                <span className="text-graphite/70">Last updated {formatDate(policy.updatedAt)}</span>
                {policy.isTemplate ? (
                  <span className="border border-brass/30 bg-brass/10 px-2 py-0.5 font-semibold uppercase tracking-[0.12em] text-brass-deep">
                    Template — awaiting business configuration
                  </span>
                ) : (
                  <span className="border border-olive/30 bg-olive/10 px-2 py-0.5 font-semibold uppercase tracking-[0.12em] text-olive">Approved copy</span>
                )}
              </div>
              <div className="prose-crekaar mt-6 whitespace-pre-line">
                {policy.content.split("\n").map((line: string, i: number) =>
                  line.startsWith("- ") ? <p key={i}>• {line.slice(2)}</p> : line ? <p key={i}>{line}</p> : <br key={i} />,
                )}
              </div>
            </>
          ) : (
            <EmptyState
              className="mt-6"
              title="This policy page is not configured"
              body="No content has been published for this policy yet. Content is managed in Admin → Content."
              action={<ButtonLink href="/contact" size="sm">Contact Crekaar</ButtonLink>}
            />
          )}
        </article>
        <aside className="lg:col-span-4">
          <div className="border border-ink/10 bg-paper p-5 lg:sticky lg:top-28">
            <p className="eyebrow text-brass-deep">Policies</p>
            <ul className="mt-3 space-y-2 text-sm">
              {POLICY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={link.href === `/${slug}` ? "text-ink underline" : "text-graphite hover:underline"}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-ink/10 pt-3 text-xs text-graphite/70">
              These pages ship as templates. Crekaar has not supplied verified shipping, returns, warranty or privacy terms for
              online orders; approved copy must be added in Admin → Content before launch.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function policyMetadata(title: string, description: string, slug: string): Metadata {
  return { title, description, alternates: { canonical: `/${slug}` } };
}
