import { useEffect } from "react";
import BrandLogo from "@/components/common/BrandLogo";

// Fill these in before publishing.
export const COMPANY = "[Company legal name]";
export const ADDRESS = "[Registered business address]";
export const EMAIL = "[dpo@yourdomain.com]";
const UPDATED = "[Effective date]";

export type LegalSection = [heading: string, body: string | string[]];

const LegalLayout = ({ title, sections }: { title: string; sections: LegalSection[] }) => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <main className="min-h-screen bg-surface px-6 py-12">
      <article className="mx-auto max-w-[70ch]">
        <BrandLogo />
        <h1 className="mt-8 text-3xl font-bold text-text-primary">{title}</h1>
        <p className="mt-2 text-sm text-text-muted">Effective: {UPDATED}</p>

        {sections.map(([heading, body], i) => (
          <section key={heading} className="mt-8">
            <h2 className="text-lg font-semibold text-text-primary">
              {i + 1}. {heading}
            </h2>
            {Array.isArray(body) ? (
              <ul className="mt-2 list-disc pl-5 space-y-1 text-text-secondary">
                {body.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ) : (
              <p className="mt-2 leading-relaxed text-text-secondary">{body}</p>
            )}
          </section>
        ))}
      </article>
    </main>
  );
};

export default LegalLayout;