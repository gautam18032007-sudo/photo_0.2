export default function VideoPlayer({ src }) {
  return <video src={src} controls style={{ borderRadius: "var(--r-sm)", maxWidth: "100%" }} />;
}
