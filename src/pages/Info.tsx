import { Link, useParams } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import ContactForm from "@/components/ContactForm";
import NewsletterForm from "@/components/NewsletterForm";
import { INFO_GROUPS, INFO_PAGES } from "@/lib/info-pages";
import { cn } from "@/lib/utils";
import NotFound from "./NotFound";

const Info = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const page = INFO_PAGES[slug];
  if (!page) return <NotFound />;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title={`${page.title} — Listoria`} description={page.intro.slice(0, 155)} canonical={`/info/${slug}`} />
      <Navbar />
      <main className="page-container flex-1 pb-24">
        <PageHeader
          eyebrow={page.eyebrow}
          title={page.title}
          subtitle={page.intro}
        >
          {page.updated && <p className="text-sm text-muted-foreground">Last updated {page.updated}</p>}
        </PageHeader>

        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-20">
          {/* Section navigation */}
          <nav aria-label="More pages" className="order-last lg:order-first">
            <div className="space-y-8 lg:sticky lg:top-28">
              {INFO_GROUPS.map((group) => (
                <div key={group.title}>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{group.title}</p>
                  <ul className="mt-3 space-y-1">
                    {group.slugs.map((s) => (
                      <li key={s}>
                        <Link
                          to={`/info/${s}`}
                          aria-current={s === slug ? "page" : undefined}
                          className={cn(
                            "block rounded-xl px-3 py-2 text-[15px] transition-colors",
                            s === slug ? "bg-secondary font-semibold text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                          )}
                        >
                          {INFO_PAGES[s].title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>

          <article className="max-w-3xl">
            <div className="space-y-12">
              {page.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-display text-2xl font-semibold">{section.heading}</h2>
                  {section.body && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{section.body}</p>}
                  {section.items && (
                    <ul className="mt-5 space-y-3">
                      {section.items.map((item) => (
                        <li key={item} className="flex gap-3 text-lg leading-relaxed text-muted-foreground">
                          <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {page.download && (
              <a href={page.download.href} download={page.download.filename} className="btn-outline mt-10">
                <Download className="h-4 w-4" /> {page.download.label}
              </a>
            )}

            {page.newsletter && (
              <div className="surface mt-12 p-7 md:p-9">
                <h2 className="font-display text-xl font-semibold">Get curated picks and member offers</h2>
                <p className="mt-2 text-muted-foreground">One thoughtful email, no spam. Unsubscribe any time.</p>
                <NewsletterForm source={slug} tone="light" className="mt-6 max-w-md" />
              </div>
            )}

            {page.cta && (
              <Link to={page.cta.to} className="btn-primary mt-12">
                {page.cta.label} <ArrowRight className="h-4 w-4" />
              </Link>
            )}

            {page.contact && (
              <section aria-labelledby="contact-form-heading" className="mt-16 border-t border-border pt-14">
                <h2 id="contact-form-heading" className="font-display text-2xl font-semibold">Send us a message</h2>
                <p className="mt-2 text-muted-foreground">We read every message and reply by email.</p>
                <div className="mt-8">
                  <ContactForm key={slug} defaultTopic={page.contact} />
                </div>
              </section>
            )}
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Info;
