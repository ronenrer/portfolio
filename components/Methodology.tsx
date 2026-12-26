export function Methodology() {
  const capabilities = [
    { title: "Strict Typography", desc: "Precise hierarchical scale using Geist/Inter, driven by negative space." },
    { title: "Rigorous Grids", desc: "Mathematical layouts honoring absolute alignment over decorative trends." },
  ];

  return (
    <section id="capabilities" className="py-32 relative z-10">
      <div className="mb-20">
        <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-primary uppercase">Methodology</h2>
      </div>

      <div className="grid grid-cols-4 md:grid-cols-12 gap-6 lg:gap-10 border-t border-arch pt-12">
        {capabilities.map((cap, idx) => (
          <div key={idx} className="col-span-4 md:col-span-6 flex flex-col gap-4">
            <h3 className="text-xl font-bold text-primary tracking-tight uppercase border-l-2 border-primary pl-4">{cap.title}</h3>
            <p className="text-muted leading-relaxed font-medium pl-4 max-w-md">
              {cap.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
