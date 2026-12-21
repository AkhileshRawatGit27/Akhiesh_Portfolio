import { useEffect, useRef, useState } from "react";
import {
  ZoomIn,
  ZoomOut,
  ExternalLink,
  Download,
  Maximize,
  Printer,
} from "lucide-react";
import { profile } from "@/lib/profile";
import { desk, clamp } from "@/lib/desktop";
const url = profile.pdf;
export default function Preview() {
  const [zoom, set] = useState(100),
    [status, show] = useState("Loading resume…");
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let disposed = false,
      cleanup = () => {};
    async function render() {
      const pdf = await import("pdfjs-dist");
      pdf.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      if (disposed) return;
      const task = pdf.getDocument(url);
      cleanup = () => {
        void task.destroy();
      };
      const doc = await task.promise;
      const page = await doc.getPage(1);
      if (disposed || !ref.current) return;
      const canvas = ref.current;
      const viewport = page.getViewport({ scale: 3.5 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvas, viewport }).promise;
      if (!disposed) show("");
    }
    render().catch(() => {
      if (!disposed)
        show("Preview unavailable. Open or download the original PDF.");
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
  return (
    <div className="pdf">
      <div className="toolbar">
        <button
          title="Zoom out"
          disabled={zoom <= 50}
          onClick={() => set(clamp(zoom - 25, 300, 50))}
        >
          <ZoomOut />
        </button>
        <button title="Fit to width" onClick={() => set(100)}>
          {zoom}%
        </button>
        <button
          title="Zoom in"
          disabled={zoom >= 300}
          onClick={() => set(clamp(zoom + 25, 300, 50))}
        >
          <ZoomIn />
        </button>
        <button title="Full screen" onClick={() => desk.maximize("resume")}>
          <Maximize />
        </button>
        <button
          title="Print"
          onClick={() => window.print()}
          disabled={!!status}
        >
          <Printer />
        </button>
        <a title="Open in new tab" href={url} target="_blank" rel="noreferrer">
          <ExternalLink />
        </a>
        <a title="Download PDF" href={url} download>
          <Download />
        </a>
      </div>
      <div className="document">
        {status && (
          <p>
            {status}{" "}
            <a href={url} target="_blank" rel="noreferrer">
              Open PDF
            </a>
          </p>
        )}
        <canvas
          hidden={!!status}
          role="img"
          aria-label="Akhilesh Rawat resume"
          ref={ref}
          style={{ width: zoom + "%" }}
        />
      </div>
    </div>
  );
}
