import { useState, useRef, useCallback } from "react";
import { FiUploadCloud, FiImage } from "react-icons/fi";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp"];
const MAX_SIZE_MB = 20;

export default function DragUpload({ onUpload }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const validate = (file) => {
    if (!ACCEPTED.includes(file.type)) {
      setError("Unsupported format. Use JPG, PNG, WEBP, GIF, or BMP.");
      return false;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File too large. Maximum ${MAX_SIZE_MB}MB.`);
      return false;
    }
    setError("");
    return true;
  };

  const handleFile = useCallback((file) => {
    if (!file) return;
    if (validate(file)) onUpload(file);
  }, [onUpload]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  }, [handleFile]);

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => setIsDragging(false);
  const onInputChange = (e) => handleFile(e.target.files?.[0]);

  return (
    <div style={styles.wrapper}>
      <div
        style={{ ...styles.dropzone, ...(isDragging ? styles.dropzoneDragging : {}) }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          style={{ display: "none" }}
          onChange={onInputChange}
        />

        <div style={styles.iconWrap}>
          <FiUploadCloud size={48} style={{ color: "var(--jade)", opacity: isDragging ? 1 : 0.7 }} />
        </div>

        <h2 style={styles.heading}>
          {isDragging ? "Drop to upload" : "Upload your image"}
        </h2>
        <p style={styles.subtext}>
          Drag & drop or click to browse
        </p>
        <p style={styles.hint}>
          JPG · PNG · WEBP · GIF · BMP &nbsp;·&nbsp; up to {MAX_SIZE_MB}MB
        </p>

        <div style={styles.btnRow}>
          <button
            style={styles.browseBtn}
            onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
          >
            <FiImage size={14} />
            Choose File
          </button>
        </div>

        {error && <p style={styles.error}>{error}</p>}
      </div>

      <div style={styles.tipRow}>
        {["Start from scratch", "Crop & resize", "Add text & stickers", "Apply filters", "Export HD"].map((tip, i) => (
          <div key={i} style={styles.tip}>
            <span style={styles.tipNum}>{i + 1}</span>
            <span style={styles.tipTxt}>{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    padding: "40px 24px",
    gap: "32px",
  },
  dropzone: {
    width: "100%",
    maxWidth: "540px",
    background: "var(--surface)",
    border: "2px dashed var(--rim2)",
    borderRadius: "var(--r-xl)",
    padding: "56px 40px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
    cursor: "pointer",
    transition: "all 0.2s ease",
    userSelect: "none",
  },
  dropzoneDragging: {
    border: "2px dashed var(--jade)",
    background: "var(--jade-ghost)",
    transform: "scale(1.01)",
    boxShadow: "0 0 40px rgba(0,232,122,0.12)",
  },
  iconWrap: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    background: "var(--jade-ghost)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "8px",
    border: "1px solid rgba(0,232,122,0.15)",
  },
  heading: {
    fontSize: "22px",
    fontWeight: "700",
    color: "var(--txt)",
    letterSpacing: "-0.02em",
  },
  subtext: {
    fontSize: "14px",
    color: "var(--txt2)",
  },
  hint: {
    fontSize: "12px",
    color: "var(--txt3)",
    marginTop: "4px",
  },
  btnRow: {
    marginTop: "16px",
  },
  browseBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "var(--jade)",
    color: "var(--ink)",
    border: "none",
    padding: "10px 24px",
    borderRadius: "10px",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "opacity 0.15s",
  },
  error: {
    marginTop: "12px",
    fontSize: "12px",
    color: "var(--coral)",
    background: "rgba(255,92,56,0.1)",
    padding: "8px 14px",
    borderRadius: "8px",
    border: "1px solid rgba(255,92,56,0.2)",
  },
  tipRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
    justifyContent: "center",
    maxWidth: "600px",
  },
  tip: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "var(--surface)",
    border: "1px solid var(--rim)",
    borderRadius: "10px",
    padding: "8px 14px",
  },
  tipNum: {
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    background: "var(--jade-ghost)",
    color: "var(--jade)",
    fontSize: "11px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid rgba(0,232,122,0.2)",
    flexShrink: 0,
  },
  tipTxt: {
    fontSize: "12px",
    color: "var(--txt2)",
    whiteSpace: "nowrap",
  },
};
