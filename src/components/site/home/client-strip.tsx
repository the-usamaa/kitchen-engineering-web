import Image from "next/image";

export type ClientLogo = { name: string; src: string };

/** Slow looping strip of client logos straight after the hero: label on the left, logos in grey that turn to colour on hover. Keeps moving under the pointer; static when motion is reduced. */
export function ClientStrip({ label, items }: { label: string; items: ClientLogo[] }) {
  if (items.length === 0) return null;
  return (
    <section className="clients" aria-label={label}>
      <p className="clients-label">{label}</p>
      <div className="clients-viewport">
        <ul className="clients-track">
          {[0, 1].map((copy) =>
            items.map((c) => (
              <li key={`${copy}-${c.name}`} aria-hidden={copy === 1 ? true : undefined}>
                <Image
                  src={c.src}
                  alt={copy === 1 ? "" : c.name}
                  width={200}
                  height={72}
                  unoptimized
                  loading="eager"
                />
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
