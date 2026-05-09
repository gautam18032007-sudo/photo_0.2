import { useApp } from "../../context/AppContext";
import GlassPanel from "../ui/GlassPanel";

export default function NotificationsPanel() {
  const { notifications } = useApp();

  return (
    <GlassPanel title="Notifications">
      {notifications.length === 0 ? (
        <p className="muted">No new notifications</p>
      ) : (
        <ul className="list">
          {notifications.map((item) => (
            <li key={item.id} className="list-item">
              <strong>{item.type.toUpperCase()}</strong>
              <span>{item.message}</span>
            </li>
          ))}
        </ul>
      )}
    </GlassPanel>
  );
}
