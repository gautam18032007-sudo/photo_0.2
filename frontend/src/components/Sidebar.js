export default function Sidebar({ addLayer }) {
  return (
    <div>
      <input type="file" onChange={(e) => addLayer(e.target.files[0])} />
    </div>
  );
}
