import "../styles/preview.css";

export function ImagePreview({ src, alt, onRemove }) {
  return (
    <div className="preview-container">
      <div className="preview-wrapper">
        <img src={src} alt={alt} className="preview-image" />
        {onRemove && (
          <button className="remove-btn" onClick={onRemove}>✕</button>
        )}
      </div>
    </div>
  );
}

export function VideoPreview({ src, onRemove }) {
  return (
    <div className="preview-container">
      <div className="preview-wrapper">
        <video controls className="preview-video">
          <source src={src} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        {onRemove && (
          <button className="remove-btn" onClick={onRemove}>✕</button>
        )}
      </div>
    </div>
  );
}

export function AudioPreview({ src, onRemove }) {
  return (
    <div className="preview-container">
      <div className="preview-wrapper audio">
        <audio controls className="preview-audio">
          <source src={src} type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
        {onRemove && (
          <button className="remove-btn" onClick={onRemove}>✕</button>
        )}
      </div>
    </div>
  );
}

export default function FilePreview({ file, fileType, src, onRemove }) {
  if (!src) return null;

  switch (fileType) {
    case "image":
      return <ImagePreview src={src} alt={file?.name} onRemove={onRemove} />;
    case "video":
      return <VideoPreview src={src} onRemove={onRemove} />;
    case "audio":
      return <AudioPreview src={src} onRemove={onRemove} />;
    default:
      return null;
  }
}
