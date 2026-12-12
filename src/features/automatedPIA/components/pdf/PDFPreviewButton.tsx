import type { LucideIcon } from 'lucide-react';
import { Download } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentProps } from 'react';

import { Button, Dialog } from '@/components/ui';

interface PdfPreviewButtonProps {
  label: string;
  title: string;
  fileName: string;
  icon: LucideIcon;
  variant?: ComponentProps<typeof Button>['variant'];
  /** Builds the PDF. Called once each time the dialog opens. */
  generate: () => Promise<Blob>;
}

export const PdfPreviewButton = ({
  label,
  title,
  fileName,
  icon: Icon,
  variant = 'filled',
  generate,
}: PdfPreviewButtonProps) => {
  const [open, setOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [url, setUrl] = useState<string | null>(null);

  // Keep the latest generate() without re-running the effect on every render.
  const generateRef = useRef(generate);
  useEffect(() => {
    generateRef.current = generate;
  });

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let objectUrl: string | null = null;

    const run = async () => {
      setUrl(null);
      setIsGenerating(true);
      setHasError(false);
      try {
        const blob = await generateRef.current();
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      } catch (error) {
        console.error('PDF generation failed', error);
        if (!cancelled) setHasError(true);
      } finally {
        if (!cancelled) setIsGenerating(false);
      }
    };

    run();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [open]);

  const handleDownload = () => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
  };

  return (
    <>
      <Button
        color="accent"
        variant={variant}
        label={label}
        prefixIcon={Icon}
        onClick={() => setOpen(true)}
      />

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fill
        size="2xl"
        icon={<Icon />}
        title={title}
        headerActions={
          <Button
            size="sm"
            color="accent"
            label="Download"
            prefixIcon={Download}
            disabled={!url}
            onClick={handleDownload}
          />
        }
      >
        {isGenerating && (
          <div className="flex h-full items-center justify-center text-sm text-text-secondary">
            Generating preview…
          </div>
        )}

        {hasError && (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-error">
            Couldn’t generate the PDF. Close this and try again.
          </div>
        )}

        {url && !isGenerating && (
          <iframe
            src={`${url}#toolbar=0&navpanes=0&scrollbar=0`}
            title={title}
            className="block h-full w-full border-0"
          />
        )}
      </Dialog>
    </>
  );
};