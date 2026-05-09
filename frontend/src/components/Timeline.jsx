export default function Timeline({ layers }) {
  return <div style={{ padding: "12px", color: "var(--txt2)", fontSize: "13px" }}>
    {layers.length > 0 ? layers.map(l => <span key={l.id}>Layer #{l.id} </span>) : "No layers"}
  </div>;
}
