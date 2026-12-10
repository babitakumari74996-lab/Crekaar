import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="container-editorial py-24 text-center">
      <p className="eyebrow text-brass-deep">404</p>
      <h1 className="mt-4 text-[clamp(2rem,4.5vw,3.4rem)]">This page has moved out of the room.</h1>
      <p className="mx-auto mt-4 max-w-lg text-sm text-graphite">
        The page you asked for does not exist. Try the catalogue, the portfolio, or talk to us about something made to measure.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/shop">Shop furniture</ButtonLink>
        <ButtonLink href="/portfolio" variant="secondary">Portfolio</ButtonLink>
        <ButtonLink href="/custom-designs" variant="ghost" className="border border-ink/15">Custom designs</ButtonLink>
      </div>
    </div>
  );
}
