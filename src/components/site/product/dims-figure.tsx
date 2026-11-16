import Image from "next/image";

const mm = new Intl.NumberFormat("en-PK");

/**
 * Outside dimensions. A dashboard drawing wins; otherwise a generic box in perspective is
 * drawn and labelled from the width, depth and height, so every product gets the figure.
 */
export function DimsFigure({
  width,
  depth,
  height,
  drawing,
  caption,
  title,
}: {
  width: number | null;
  depth: number | null;
  height: number | null;
  drawing: { url: string; alt: string } | null;
  caption: string;
  title: string;
}) {
  if (drawing) {
    return (
      <figure className="dims">
        <Image
          src={drawing.url}
          alt={drawing.alt || `${title} dimension drawing`}
          width={800}
          height={600}
          sizes="(max-width: 1080px) 560px, 36vw"
        />
        <figcaption>{caption}</figcaption>
      </figure>
    );
  }

  // Box proportions follow the real numbers, clamped so odd shapes still read.
  const w = width ?? 600;
  const d = depth ?? w * 0.7;
  const h = height ?? w * 0.7;
  const scale = 220 / Math.max(w, h);
  const fw = Math.max(90, Math.min(260, w * scale));
  const fh = Math.max(70, Math.min(220, h * scale));
  const dx = Math.max(24, Math.min(90, d * scale * 0.45));
  const dy = dx * 0.55;
  const x0 = 50;
  const y0 = 40 + dy;
  const right = x0 + fw;
  const bottom = y0 + fh;
  const vbW = right + dx + 60;
  const vbH = bottom + 50;
  const label = [
    width && `${mm.format(width)} mm wide`,
    height && `${mm.format(height)} mm high`,
    depth && `${mm.format(depth)} mm deep`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <figure className="dims">
      <svg viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={`Outline: ${label}`}>
        <g fill="none" stroke="currentColor" strokeWidth="1.2">
          <rect x={x0} y={y0} width={fw} height={fh} />
          <path
            d={`M${x0} ${y0}l${dx} ${-dy}h${fw}v${fh}l${-dx} ${dy}M${right} ${y0}l${dx} ${-dy}`}
          />
        </g>
        <g stroke="var(--crimson-600)" strokeWidth="1" fill="none">
          {width && (
            <path
              d={`M${x0} ${bottom + 22}h${fw}M${x0} ${bottom + 16}v12M${right} ${bottom + 16}v12`}
            />
          )}
          {height && (
            <path
              d={`M${right + dx + 22} ${y0 - dy}v${fh}M${right + dx + 16} ${y0 - dy}h12M${right + dx + 16} ${y0 - dy + fh}h12`}
            />
          )}
          {depth && <path d={`M${right + 8} ${y0 + 4}l${dx} ${-dy}`} strokeDasharray="3 3" />}
        </g>
        {width && (
          <text className="t" x={x0 + fw / 2} y={bottom + 44} textAnchor="middle">
            W {mm.format(width)} mm
          </text>
        )}
        {height && (
          <text
            className="t"
            x={right + dx + 40}
            y={y0 - dy + fh / 2}
            textAnchor="middle"
            transform={`rotate(90 ${right + dx + 40} ${y0 - dy + fh / 2})`}
          >
            H {mm.format(height)} mm
          </text>
        )}
        {depth && (
          <text className="t" x={right + dx} y={y0 - dy - 12} textAnchor="end">
            D {mm.format(depth)} mm
          </text>
        )}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
