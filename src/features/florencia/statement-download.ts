import type { statementPdf } from "./statement-pdf";

type Request = Parameters<typeof statementPdf>;

async function render(args: Request, signal: AbortSignal) {
  const { default: Renderer } = await import("./statement.worker?worker&inline");
  signal.throwIfAborted();
  const worker = new Renderer();
  let cleanup: () => void = () => {};
  try {
    return await new Promise<ArrayBuffer>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Tempo de emissão excedido")), 30000);
      const cancel = () => reject(signal.reason);
      signal.addEventListener("abort", cancel, { once: true });
      worker.onmessage = ({ data }) => resolve(data);
      worker.onerror = worker.onmessageerror = () => reject(new Error("Renderização indisponível"));
      cleanup = () => {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
      };
      worker.postMessage(args);
    });
  } finally {
    cleanup();
    worker.terminate();
  }
}

export async function downloadStatement(args: Request, signal: AbortSignal) {
  const filename = args[3]
    ? `VitalOS-CineTED-colecao-0${args[3]}-demo.pdf`
    : "VitalOS-participacao-demo.pdf";
  let data: ArrayBuffer;
  try {
    data = await render(args, signal);
  } catch {
    // Navegadores com restrições de workers mantêm a emissão local.
    signal.throwIfAborted();
    const { statementPdf } = await import("./statement-pdf");
    signal.throwIfAborted();
    statementPdf(...args).save(filename);
    return;
  }
  signal.throwIfAborted();
  const url = URL.createObjectURL(new Blob([data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
