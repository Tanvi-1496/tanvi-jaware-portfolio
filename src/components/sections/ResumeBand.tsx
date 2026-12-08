import { DownloadIcon, FileIcon } from "../ui/icons";

export function ResumeBand({ resumeHref, isPdf }: { resumeHref: string; isPdf: boolean }) {
  return (
    <section aria-labelledby="resume-title" className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="glass relative overflow-hidden rounded-[1.75rem] p-8 sm:p-12" data-reveal>
        <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,var(--glow-violet),transparent)]" />
        <div aria-hidden className="hairline-gold absolute inset-x-10 top-0" />
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="eyebrow mb-3">Résumé</p>
            <h2 id="resume-title" className="font-display text-3xl font-medium text-fg">
              Everything on one page
            </h2>
            <p className="mt-3 text-muted">
              Generated from the same data as this site, so it never goes out of date. Open it and save it as a PDF, or print it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={resumeHref} className="btn btn-primary" {...(isPdf ? { download: true } : {})}>
              <DownloadIcon size={16} /> Download résumé
            </a>
            {!isPdf ? (
              <a href="/resume" className="btn btn-ghost">
                <FileIcon size={16} /> View online
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
