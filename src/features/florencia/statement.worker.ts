import { statementPdf } from "./statement-pdf";

self.onmessage = ({ data }: MessageEvent<Parameters<typeof statementPdf>>) => {
  const pdf = statementPdf(...data).output("arraybuffer");
  self.postMessage(pdf, { transfer: [pdf] });
};
