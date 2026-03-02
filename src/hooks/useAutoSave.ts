import { useState, useEffect } from 'react';

export function useAutoSave(data: any, intervalMs: number = 30000) {
  const [lastSaved, setLastSaved] = useState<Date>(new Date());
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Simulate change detection
  useEffect(() => {
    setHasUnsavedChanges(true);
  }, [data]);

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const timer = setInterval(() => {
      setIsSaving(true);

      // Simulate API call
      setTimeout(() => {
        setLastSaved(new Date());
        setIsSaving(false);
        setHasUnsavedChanges(false);
      }, 800); // 800ms save duration
    }, intervalMs);

    return () => clearInterval(timer);
  }, [hasUnsavedChanges, intervalMs]);

  return {
    lastSaved,
    isSaving,
    hasUnsavedChanges
  };
}