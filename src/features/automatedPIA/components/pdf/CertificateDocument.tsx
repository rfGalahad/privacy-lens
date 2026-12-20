import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

import type { RiskLevel } from '@/lib/supabase/pia';
import logoSrc from '@/assets/logo-pdg-2.png'; // Philippine Data Guardians logo (PNG/JPG)

import type { PIACertificateData } from './certificateTypes';

const NAVY = '#0b2a55';
const INK = '#1a1a1a';
const MUTED = '#6b6b6b';
const HAIRLINE = '#d9d9d9';

const LEVEL_COLORS: Record<RiskLevel, string> = {
  low: '#1f9d55', medium: '#c67c00', high: '#e0393e', critical: '#9b1c1c',
};

const styles = StyleSheet.create({
  page: { padding: 36, fontFamily: 'Helvetica', color: INK, backgroundColor: '#ffffff' },
  frame: {
    flex: 1, border: `0.75pt solid ${NAVY}`,
    paddingTop: 36, paddingBottom: 44, paddingHorizontal: 48,
  },

  // Header
  header: { alignItems: 'center' },
  logo: { height: 54, objectFit: 'contain' },
  platform: {
    fontSize: 7, letterSpacing: 1.4, textTransform: 'uppercase', color: MUTED, marginTop: 10,
  },
  title: { fontFamily: 'Times-Bold', fontSize: 22, color: NAVY, textAlign: 'center', marginTop: 22 },
  subtitle: {
    fontSize: 8, letterSpacing: 2, textTransform: 'uppercase', color: MUTED, marginTop: 6,
  },
  rule: { width: 36, borderTop: `1pt solid ${NAVY}`, marginTop: 16 },

  // Meta
  metaRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginTop: 22, paddingBottom: 10, borderBottom: `0.5pt solid ${HAIRLINE}`,
  },
  label: { fontSize: 7, letterSpacing: 1, textTransform: 'uppercase', color: MUTED },
  metaValue: { fontSize: 10, fontFamily: 'Helvetica-Bold', marginTop: 3 },

  // Statement
  statement: { fontSize: 9.5, lineHeight: 1.6, marginTop: 18, textAlign: 'justify' },
  bold: { fontFamily: 'Helvetica-Bold' },

  // Details
  details: { marginTop: 18, borderTop: `0.5pt solid ${HAIRLINE}` },
  detailRow: {
    flexDirection: 'row', paddingVertical: 8, borderBottom: `0.5pt solid ${HAIRLINE}`,
  },
  detailLabel: { width: 130 },
  detailValue: { flex: 1, fontSize: 10 },

  // Notice
  notice: { marginTop: 20, marginBottom: 20, borderLeft: `2pt solid ${NAVY}`, paddingLeft: 10, paddingVertical: 2 },
  noticeTitle: {
    fontSize: 7.5, letterSpacing: 1, textTransform: 'uppercase', fontFamily: 'Helvetica-Bold',
  },
  noticeText: { fontSize: 8.5, lineHeight: 1.55, color: MUTED, marginTop: 4 },

  // Verification + remarks
  bottomRow: { flexDirection: 'row', gap: 20, marginTop: 'auto', alignItems: 'flex-end' },
  qr: { width: 72, height: 72 },
  verifyText: { flex: 1, fontSize: 7.5, lineHeight: 1.6, color: MUTED },

  // Footer
  footer: {
    position: 'absolute', bottom: 16, left: 0, right: 0,
    textAlign: 'center', fontSize: 7, color: MUTED,
  },
});

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={styles.detailRow}>
    <Text style={[styles.label, styles.detailLabel]}>{label}</Text>
    <Text style={styles.detailValue}>{children}</Text>
  </View>
);

export const CertificateDocument = ({
  data,
  qrDataUrl,
}: {
  data: PIACertificateData;
  qrDataUrl: string;
}) => {
  const verifyHost = new URL(data.verifyUrl).host;

  return (
    <Document
      title={`PIA Certificate – ${data.certificateNumber}`}
      author="Philippine Data Guardians"
      subject={data.projectName}
    >
      <Page size="A4" style={styles.page} wrap={false}>
        <View style={styles.frame}>
          {/* HEADER */}
          <View style={styles.header}>
            <Image src={logoSrc} style={styles.logo} />
            <Text style={styles.platform}>Privacy Impact Assessment Tool by Philippine Data Guardians</Text>
            <Text style={styles.title}>Certificate of Privacy Impact Assessment</Text>
            <Text style={styles.subtitle}>Conduct and Review</Text>
            <View style={styles.rule} />
          </View>

          {/* NUMBER + DATE */}
          <View style={styles.metaRow}>
            <View>
              <Text style={styles.label}>Certificate No.</Text>
              <Text style={styles.metaValue}>{data.certificateNumber}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.label}>Date issued</Text>
              <Text style={styles.metaValue}>{data.issuedAt}</Text>
            </View>
          </View>

          {/* STATEMENT */}
          <Text style={styles.statement}>
            This is to certify that the Privacy Impact Assessment for the project identified below
            has been conducted, reviewed and logged through <Text style={styles.bold}>Privacy Impact Assessment</Text>,
            the PIA platform of <Text style={styles.bold}>Philippine Data Guardians (PDG)</Text>.
            Privacy risks, compliance gaps and recommendations have been recorded for action by the{' '}
            <Text style={styles.bold}>Personal Information Controller (PIC)</Text> under the Data
            Privacy Act of 2012 (R.A. 10173).
          </Text>

          {/* DETAILS */}
          <View style={styles.details}>
            <Row label="Organization (PIC)">{data.organization.toUpperCase()}</Row>
            <Row label="Project / System">{data.projectName}</Row>
            <Row label="Assessed">{data.dateOfAssessment}</Row>
            <Row label="Finalized">{data.finalizedAt}</Row>
            <View style={styles.detailRow}>
              <Text style={[styles.label, styles.detailLabel]}>Risk rating</Text>
              <Text style={styles.detailValue}>
                <Text style={{ fontFamily: 'Helvetica-Bold', color: LEVEL_COLORS[data.finalLevel] }}>
                  {data.finalLevel.toUpperCase()}
                </Text>
                {`  (computed score ${data.computedScore}/100)`}
              </Text>
            </View>
            <Row label="Logged findings">
              {`${data.riskCount} risks · ${data.gapCount} gaps · ${data.recommendationCount} recommendations`}
            </Row>
          </View>

          {/* NOTICE */}
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Notice: not a clearance or authority to operate</Text>
            <Text style={styles.noticeText}>
              This certificate only confirms that a PIA was conducted and reviewed through PIA Tool by Philippine Data Guardians. 
              It is not a regulatory clearance, an endorsement, or an attestation of
              compliance with R.A. 10173. The PIC remains solely responsible for implementing the
              recommendations before or during data processing.
            </Text>
          </View>

          {/* VERIFY + REMARKS */}
          <View style={styles.bottomRow}>
            <Image src={qrDataUrl} style={styles.qr} />
            <Text style={styles.verifyText}>
              <Text style={styles.bold}>Scan to verify authenticity.</Text>
              {`\n${verifyHost}\nElectronically issued; no signature required.\nRetain this certificate with the linked PIA report for five (5) years from approval.`}
            </Text>
          </View>
        </View>

        <Text style={styles.footer} fixed>
          Privacy Impact Assessment by Philippine Data Guardians · pdg-pia.org
        </Text>
      </Page>
    </Document>
  );
};