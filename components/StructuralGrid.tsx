/** `dark` draws pale lines for dark or coloured sections. `inline` draws the lines inside a section (over its background), instead of fixed behind the whole page. */
export function StructuralGrid({ inline = false, dark = false }: { inline?: boolean; dark?: boolean }) {
  return (
    <div aria-hidden="true" className={`${inline ? "absolute" : "fixed"} inset-0 z-0 pointer-events-none flex justify-center`}>
      <div className="w-full max-w-7xl h-full px-6 md:px-12 lg:px-20 xl:px-24">
        <div className={`w-full h-full grid grid-cols-4 md:grid-cols-12 gap-6 lg:gap-10 ${dark ? "" : "opacity-30"}`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className={`h-full border-l ${dark ? "border-white/[0.14]" : "border-arch"} ${i >= 4 ? "hidden md:block" : ""} ${i === 11 ? "border-r" : ""}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
