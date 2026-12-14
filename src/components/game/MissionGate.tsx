/**
 * Safety wrapper around the 3D mission.
 *
 * - If the browser has no WebGL (old phone, locked-down work laptop), we
 *   show a friendly message instead of mounting the canvas.
 * - An error boundary catches anything that throws while rendering the
 *   scene, so a GPU/driver hiccup can never take down the whole site.
 */
import { Component, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { hasWebGL } from "../../lib/device";

function Fallback({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="force-night drafting-grid flex min-h-dvh items-center justify-center bg-bg p-6 text-center text-ink">
      <div className="hud-box crop max-w-md p-8">
        <p className="label text-red">Mission control</p>
        <h1 className="display mt-3 text-2xl">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-2">{detail}</p>
        <Link to="/" className="btn mt-6">
          <span className="arrow">←</span> Back to the site
        </Link>
      </div>
    </div>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <Fallback
          title="Houston, we have a problem"
          detail="The 3D simulation hit an error on this device. Everything else on the site still works — try again later or on a desktop browser."
        />
      );
    }
    return this.props.children;
  }
}

export default function MissionGate({ children }: { children: ReactNode }) {
  if (!hasWebGL()) {
    return (
      <Fallback
        title="No launch window on this device"
        detail="The moon needs WebGL, which this browser doesn't support (or has turned off). The rest of the site works fine without it."
      />
    );
  }
  return <SceneErrorBoundary>{children}</SceneErrorBoundary>;
}
