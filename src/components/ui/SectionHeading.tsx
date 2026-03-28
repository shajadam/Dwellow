export default function SectionHeading({
  title,
  subtitle,
  align = "center",
}: {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "text-center" : "text-left"}>
      <h2 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-neutral-500 max-w-2xl text-base sm:text-lg leading-relaxed mx-auto">
          {subtitle}
        </p>
      )}
    </div>
  );
}
