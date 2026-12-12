import { Download } from 'lucide-react';

import { PdfPreviewButton } from './PDFPreviewButton';
import type { PIAReportData } from './reportTypes';

export const DownloadPdfButton = ({ data }: { data: PIAReportData }) => (
  <PdfPreviewButton
    label="Download PDF"
    title={`PIA – ${data.projectName}`}
    fileName={`PIA-${data.projectName.replace(/[^\w-]+/g, '_')}.pdf`}
    icon={Download}
    generate={async () => {
      const [{ pdf }, { PIAReportDocument }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./PIAReportDocument'),
      ]);
      return pdf(<PIAReportDocument data={data} />).toBlob();
    }}
  />
);