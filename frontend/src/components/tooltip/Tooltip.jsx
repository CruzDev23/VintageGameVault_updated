import { useEffect } from "react";

const Tooltip = ({ message = "", type = "info", onClose, duration = 2500 }) => {
  useEffect(() => {
    if (!onClose) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className={`custom-tooltip custom-tooltip--${type}`}>{message}</div>
  );
};

export default Tooltip;
