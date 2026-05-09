import clsx from "clsx";

export default function GlassPanel({ title, actions, className, children }) {
  return (
    <section className={clsx("glass-panel", className)}>
      {(title || actions) && (
        <header className="glass-panel-header">
          <h3>{title}</h3>
          <div className="glass-panel-actions">{actions}</div>
        </header>
      )}
      <div className="glass-panel-body">{children}</div>
    </section>
  );
}
