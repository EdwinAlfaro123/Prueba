const U = (id, w, h) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=65&auto=format`;

// id: parte tras "photo-" · w/h: tamaño intrínseco (proporción) · sizes: atributo sizes
export default function Foto({ id, w, h, sizes, alt = "", prioridad = false, anchos = [480, 640, 800, 1200], ...resto }) {
  const alto = (a) => Math.round((a * h) / w);
  return (
    <img
      src={U(id, 800, alto(800))}
      srcSet={anchos.map((a) => `${U(id, a, alto(a))} ${a}w`).join(", ")}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      decoding="async"
      loading={prioridad ? "eager" : "lazy"}
      fetchPriority={prioridad ? "high" : undefined}
      {...resto}
    />
  );
}
