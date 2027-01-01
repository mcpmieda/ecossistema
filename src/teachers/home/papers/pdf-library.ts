import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import decoder from 'pdfjs-dist/wasm/jbig2_nowasm_fallback.js?url';
import 'pdfjs-dist/wasm/openjpeg_nowasm_fallback.js?url';

GlobalWorkerOptions.workerSrc = worker;
/** Where the library finds by itself, by their names, what opens the pictures of an office scanner. */
const DECODERS = decoder.slice(0, decoder.lastIndexOf('/') + 1);
export const openPdf = (data: ArrayBuffer) =>
  getDocument({ data, useWasm: false, wasmUrl: DECODERS });
