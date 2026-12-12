import { Award } from 'lucide-react';

import { PdfPreviewButton } from './PDFPreviewButton';
import type { PIACertificateData } from './certificateTypes';

export const DownloadCertificateButton = ({ data }: { data: PIACertificateData }) => (
  <PdfPreviewButton
    label="Certificate"
    variant="outlined"
    title={`Certificate – ${data.certificateNumber}`}
    fileName={`PIA-Certificate-${data.certificateNumber}.pdf`}
    icon={Award}
    generate={async () => {
      const [{ pdf }, { CertificateDocument }, { toDataURL }] = await Promise.all([
        import('@react-pdf/renderer'),
        import('./CertificateDocument'),
        import('qrcode'),
      ]);

      const qrDataUrl = await toDataURL(data.verifyUrl, {
        margin: 0,
        width: 320,
        errorCorrectionLevel: 'M',
        color: { dark: '#1a1a1a', light: '#ffffff' },
      });

      return pdf(<CertificateDocument data={data} qrDataUrl={qrDataUrl} />).toBlob();
    }}
  />
);