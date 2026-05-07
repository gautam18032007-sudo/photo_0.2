export default function ImageCanvas({ layers }) {
  return (
    <div style={{ position: "relative", height: 400, background: "var(--surface)", borderRadius: "var(--r-md)", overflow: "hidden" }}>
      {layers.map(l => (
        <img key={l.id} src={l.src} alt="" style={{
          position: "absolute", top: l.y, left: l.x, width: l.width,
          borderRadius: "8px", boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
        }} />
      ))}
    </div>
  );
}
