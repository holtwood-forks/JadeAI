'use client';

import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useAuth } from './use-auth';
import { createPdfSnapshot } from '@/lib/pdf/snapshot';
import { createPdfSnapshotKey } from '@/lib/pdf/snapshot-key';
import { requestResumePdf } from '@/lib/pdf/request-resume-pdf';
import type { PdfLayout } from '@/lib/pdf/layout';
import type { Resume } from '@/types/resume';

/**
 * Export the current editor state as a PDF.
 *
 * The snapshot is sent by POST so unsaved edits (including drag-reordered
 * sections) are rendered without writing to the server. Editing never starts
 * a render; only an explicit export call does.
 */
export function usePdfExport(resume: Resume | null) {
  const { user } = useAuth();
  const identityKey = user?.id ?? null;
  const [isExporting, setIsExporting] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const resumeId = resume?.id;
  const resumeSnapshotKey = useMemo(
    () => (resume ? createPdfSnapshotKey(resume) : null),
    [resume]
  );

  // Abort when the exported resume identity, authenticated identity, or the
  // export-relevant draft changes. Depending on object identity would cancel
  // an export when save() replaces the object after its own successful PUT.
  useEffect(() => () => {
    pending.current?.abort();
  }, [resumeId, identityKey, resumeSnapshotKey]);

  const exportPdf = useCallback(
    async (filename: string, layout: PdfLayout, beforeExport?: () => Promise<void>) => {
      if (!resume) throw new Error('Resume is not loaded');
      if (pending.current) throw new Error('PDF download is already in progress');

      const controller = new AbortController();
      pending.current = controller;
      setIsExporting(true);
      try {
        await beforeExport?.();
        controller.signal.throwIfAborted();
        const result = await requestResumePdf(
          resume.id,
          createPdfSnapshot(resume),
          layout,
          {
            signal: controller.signal,
            fingerprint: localStorage.getItem('jade_fingerprint'),
          }
        );
        controller.signal.throwIfAborted();

        const url = URL.createObjectURL(result.blob);
        try {
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          link.remove();
        } finally {
          URL.revokeObjectURL(url);
        }
        return { fitOnePageFailed: result.fitOnePageFailed };
      } finally {
        if (pending.current === controller) pending.current = null;
        setIsExporting(false);
      }
    },
    [resume]
  );

  return { exportPdf, isExporting };
}
