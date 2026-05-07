export default function InstructionBox() {
  return <textarea placeholder="AI command..." style={{
    width: "100%", background: "var(--surface2)", border: "1px solid var(--rim)",
    color: "var(--txt)", padding: "12px", borderRadius: "var(--r-sm)",
    fontFamily: "inherit", fontSize: "13px", outline: "none", resize: "vertical",
    minHeight: "80px",
  }} />;
}
