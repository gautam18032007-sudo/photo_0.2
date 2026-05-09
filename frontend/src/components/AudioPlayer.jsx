export default function AudioPlayer({ src }) {
  return <audio src={src} controls style={{ width: "100%" }} />;
}
