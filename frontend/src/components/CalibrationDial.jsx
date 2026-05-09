export default function CalibrationDial({ compact = false }) {
  const ticks = Array.from({ length: compact ? 48 : 72 });
  const labels = compact ? ["AI", "SYNC", "EDIT", "EXPORT"] : ["IMAGE", "VIDEO", "AUDIO", "AI", "SYNC", "EXPORT"];

  return (
    <div className={compact ? "calibration-dial compact" : "calibration-dial"} aria-hidden="true">
      <div className="dial-crosshair dial-crosshair-x" />
      <div className="dial-crosshair dial-crosshair-y" />
      <div className="dial-ring dial-ring-outer" />
      <div className="dial-ring dial-ring-mid" />
      <div className="dial-ring dial-ring-inner" />
      <div className="dial-ticks dial-spin-slow">
        {ticks.map((_, index) => (
          <span
            key={index}
            className={index % 6 === 0 ? "dial-tick major" : "dial-tick"}
            style={{ transform: `rotate(${(360 / ticks.length) * index}deg)` }}
          />
        ))}
      </div>
      <div className="dial-labels dial-spin-reverse">
        {labels.map((label, index) => (
          <span
            key={label}
            className="dial-label"
            style={{ transform: `rotate(${(360 / labels.length) * index}deg) translateY(-45%)` }}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="dial-core">
        <div className="dial-core-hex" />
        <div className="dial-core-dot" />
        <small>CALIBRATED</small>
        <strong>00:AI</strong>
      </div>
      <div className="dial-readout readout-a">ISO 2048</div>
      <div className="dial-readout readout-b">FRAME 60</div>
      <div className="dial-readout readout-c">LATENCY 08MS</div>
    </div>
  );
}
