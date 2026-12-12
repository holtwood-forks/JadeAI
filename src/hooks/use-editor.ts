'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useFingerprint } from './use-fingerprint';
import { useResumeStore } from '@/stores/resume-store';
import { useEditorStore } from '@/stores/editor-store';
import { syncResumeFromServer } from '@/lib/editor/resume-history-actions';

export function useEditor(resumeId: string) {
  const { fingerprint, isLoading: fingerprintLoading } = useFingerprint();
  const [failedId, setFailedId] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const { sections, currentResume, updateSection, addSection, removeSection, reorderSections, reset: resetResume } = useResumeStore();
  const { reset: resetEditor } = useEditorStore();

  const loadResume = useCallback(async () => {
    if (fingerprintLoading) return;

    // Aborting the previous load prevents a slow response for an older
    // resumeId from overwriting the store after a fast navigation (the
    // effect cleanup fires when resumeId changes).
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setFailedId(null);

    try {
      const res = await fetch(`/api/resume/${resumeId}`, {
        headers: fingerprint ? { 'x-fingerprint': fingerprint } : {},
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Resume loading failed (${res.status})`);

      const data = await res.json();
      if (controller.signal.aborted) return;
      if (data?.id !== resumeId) {
        throw new Error('Resume response did not match the requested id');
      }

      await syncResumeFromServer({
        ...data,
        sections: data.sections || [],
        themeConfig: data.themeConfig || {},
        createdAt: new Date(data.createdAt),
        updatedAt: new Date(data.updatedAt),
      }, {
        saveVersion: true,
        source: 'checkpoint',
      });
    } catch (error) {
      if (!controller.signal.aborted) {
        console.error('Failed to load resume:', error);
        setFailedId(resumeId);
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
      }
    }
  }, [resumeId, fingerprintLoading, fingerprint]);

  useEffect(() => {
    void loadResume();

    return () => {
      request.current?.abort();
      request.current = null;
      resetResume();
      resetEditor();
    };
  }, [loadResume, resetResume, resetEditor]);

  return {
    resume: currentResume?.id === resumeId ? currentResume : null,
    loadError: failedId === resumeId,
    sections,
    updateSection,
    addSection,
    removeSection,
    reorderSections,
    loadResume,
  };
}
