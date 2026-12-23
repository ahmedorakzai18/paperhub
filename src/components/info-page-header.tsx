import Link from "next/link";

type InfoPageHeaderProps = {
  title: string;
  description: string;
};

export default function InfoPageHeader({
  title,
  description,
}: InfoPageHeaderProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-rule pb-4">
      <Link
        href="/"
        className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink sm:min-h-8 sm:text-xs"
      >
        <span aria-hidden="true">&larr;</span>
        <span>Back to Home</span>
      </Link>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[clamp(1.625rem,3.2vw,2.25rem)] leading-tight font-semibold tracking-tight text-ink">
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
          {description}
        </p>
      </div>
    </div>
  );
}
