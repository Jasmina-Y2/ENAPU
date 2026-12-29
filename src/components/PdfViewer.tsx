import React, { useEffect, useRef, useState } from 'react';
import { IonSpinner } from '@ionic/react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useLanguage } from '../context/LanguageContext';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfViewerProps {
  src: string;
  maxHeight?: string;
}

const decodeDataUrlToBytes = (dataUrl: string): Uint8Array => {
  const parts = dataUrl.split(',');
  const raw = atob(parts[1] || '');
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i);
  }
  return bytes;
};

const PdfViewer: React.FC<PdfViewerProps> = ({ src, maxHeight = '460px' }) => {
  const { tr } = useLanguage();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [numPages, setNumPages] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: pdfjsLib.PDFDocumentLoadingTask | null = null;
    let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;

    const renderPdf = async () => {
      if (!src) return;
      setLoading(true);
      setErrorMsg('');
      setNumPages(0);

      try {
        let data: Uint8Array | ArrayBuffer;
        if (src.startsWith('data:')) {
          data = decodeDataUrlToBytes(src);
        } else {
          const resp = await fetch(src);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          data = await resp.arrayBuffer();
        }

        loadingTask = pdfjsLib.getDocument({ data });
        pdfDoc = await loadingTask.promise;
        if (cancelled) return;

        setNumPages(pdfDoc.numPages);
        const container = containerRef.current;
        if (!container) return;
        container.innerHTML = '';

        const targetWidth = Math.max(container.clientWidth - 24, 520);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          if (cancelled) return;
          const page = await pdfDoc.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const scale = targetWidth / unscaledViewport.width;
          const viewport = page.getViewport({ scale });

          const pageWrap = document.createElement('div');
          pageWrap.style.marginBottom = '12px';
          pageWrap.style.background = '#ffffff';
          pageWrap.style.border = '1px solid #e2e8f0';
          pageWrap.style.borderRadius = '6px';
          pageWrap.style.overflow = 'hidden';
          pageWrap.style.boxShadow = '0 1px 2px rgba(15, 23, 42, 0.06)';

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = '100%';
          canvas.style.height = 'auto';
          canvas.style.display = 'block';

          if (context) {
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            await page.render({ canvasContext: context, viewport, canvas }).promise;
          }

          pageWrap.appendChild(canvas);
          container.appendChild(pageWrap);
        }
      } catch (err: any) {
        if (!cancelled) {
          setErrorMsg(err?.message || 'No se pudo renderizar el archivo PDF.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    renderPdf();

    return () => {
      cancelled = true;
      if (pdfDoc) {
        pdfDoc.cleanup().catch(() => {});
      }
      if (loadingTask) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [src]);

  return (
    <div
      style={{
        width: '100%',
        maxHeight,
        overflowY: 'auto',
        background: '#f1f5f9',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '12px',
        boxSizing: 'border-box',
      }}
    >
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '24px', color: '#475569', fontSize: '0.84rem' }}>
          <IonSpinner name="crescent" color="primary" />
          <span>{tr("Cargando PDF...")}</span>
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '16px', color: '#dc2626', fontSize: '0.84rem', textAlign: 'center' }}>
          {tr("No se pudo mostrar la vista previa (")}{errorMsg}). Usa <strong>{tr("Abrir en pestaña")}</strong> o <strong>{tr("Descargar")}</strong>.
        </div>
      )}

      {!loading && !errorMsg && numPages > 0 && (
        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', marginBottom: '8px', textAlign: 'right' }}>
          {numPages} {numPages === 1 ? 'página' : 'páginas'}
        </div>
      )}

      <div ref={containerRef} />
    </div>
  );
};

export default PdfViewer;
