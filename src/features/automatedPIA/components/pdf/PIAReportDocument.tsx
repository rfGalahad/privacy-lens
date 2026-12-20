import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

import type { RiskLevel } from '@/lib/supabase/pia';

import type { PIAReportData } from './reportTypes';

const LEVEL_ORDER: RiskLevel[] = ['low', 'medium', 'high', 'critical'];
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;
const LEVEL_COLORS: Record<RiskLevel, string> = {
  low: '#1f9d55', medium: '#c67c00', high: '#e0393e', critical: '#9b1c1c',
};

const BREAKDOWN_LABELS = [
  ['sensitivity', 'Data sensitivity'],
  ['exposure', 'Exposure'],
  ['gaps', 'Control gaps'],
  ['mitigation', 'Mitigation credit'],
] as const;

const INK = '#1a1a1a';
const MUTED = '#666666';
const HAIRLINE = '#dcdcdc';

const styles = StyleSheet.create({
  page: {
    paddingTop: 48, paddingHorizontal: 48, paddingBottom: 64,
    fontSize: 9.5, fontFamily: 'Helvetica', color: INK, lineHeight: 1.45,
  },

  // Header
  eyebrow: { fontSize: 7.5, letterSpacing: 1.6, textTransform: 'uppercase', color: MUTED },
  title: { fontSize: 22, fontFamily: 'Helvetica-Bold', marginTop: 6 },
  metaGrid: {
    flexDirection: 'row', marginTop: 16, paddingVertical: 10,
    borderTop: `0.5pt solid ${HAIRLINE}`, borderBottom: `0.5pt solid ${HAIRLINE}`,
  },
  metaCell: { flex: 1, paddingRight: 8 },
  label: { fontSize: 7, letterSpacing: 1, textTransform: 'uppercase', color: MUTED },
  metaValue: { fontSize: 9.5, marginTop: 3 },

  // Section
  section: { marginTop: 22 },
  h2: {
    fontSize: 8, letterSpacing: 1.4, textTransform: 'uppercase', fontFamily: 'Helvetica-Bold',
    paddingBottom: 5, marginBottom: 8, borderBottom: `0.5pt solid ${INK}`,
  },

  // Result
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  resultLevel: { fontSize: 20, fontFamily: 'Helvetica-Bold', marginTop: 3 },
  resultMeta: { color: MUTED, textAlign: 'right' },
  justification: { color: MUTED, marginTop: 8 },

  // Breakdown
  breakdownRow: { flexDirection: 'row', marginTop: 12 },
  breakdownCell: { flex: 1, paddingRight: 8 },
  breakdownValue: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginTop: 3 },

  // Items
  item: { paddingVertical: 7, borderBottom: `0.5pt solid ${HAIRLINE}` },
  itemHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  itemTitle: { flex: 1, fontFamily: 'Helvetica-Bold' },
  itemLevel: { fontSize: 7, letterSpacing: 1, textTransform: 'uppercase', fontFamily: 'Helvetica-Bold' },
  itemBody: { color: MUTED, marginTop: 2 },
  itemMeta: { fontSize: 8, color: MUTED, marginTop: 3 },

  // Sign-off
  signGrid: { flexDirection: 'row', gap: 24, marginTop: 4 },
  signCell: { flex: 1 },
  signSpace: { height: 44, borderBottom: `0.5pt solid ${INK}` },
  signName: { fontFamily: 'Helvetica-Bold', marginTop: 5 },
  signDate: { marginTop: 14, color: MUTED, fontSize: 8 },

  note: { marginTop: 18, fontSize: 8, color: MUTED },

  footer: {
    position: 'absolute', bottom: 28, left: 48, right: 48,
    paddingTop: 6, borderTop: `0.5pt solid ${HAIRLINE}`,
    flexDirection: 'row', justifyContent: 'space-between', fontSize: 7.5, color: MUTED,
  },
});

type Reviewable = { decision: string; source: string };

const visible = <T extends { decision: string }>(items: T[]) =>
  items.filter((item) => item.decision !== 'rejected');

const origin = (item: Reviewable) =>
  item.source === 'analyst' ? 'Added by analyst' : item.decision === 'edited' ? 'Edited by analyst' : '';

const meta = (...parts: (string | undefined | false)[]) => parts.filter(Boolean).join('  ·  ');

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.h2} minPresenceAhead={60}>{title}</Text>
    {children}
  </View>
);

const Field = ({ label, children }: { label: string; children: string }) => (
  <View style={styles.metaCell}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.metaValue}>{children}</Text>
  </View>
);

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export const PIAReportDocument = ({ data }: { data: PIAReportData }) => {
  const risks = visible(data.review.risks).sort(
    (a, b) => LEVEL_ORDER.indexOf(b.level) - LEVEL_ORDER.indexOf(a.level),
  );
  const gaps = visible(data.review.gaps);
  const recommendations = visible(data.review.recommendations).sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  );
  const { signOffs } = data;

  return (
    <Document title={`PIA - ${data.projectName}`} author={signOffs.reviewedBy.name}>
      <Page size="A4" style={styles.page}>
        {/* HEADER */}
        <Text style={styles.eyebrow}>Privacy Impact Assessment</Text>
        <Text style={styles.title}>{data.projectName}</Text>

        <View style={styles.metaGrid}>
          <Field label="Department">{data.department.toUpperCase()}</Field>
          <Field label="Conducted By">{data.responsibleOfficerName}</Field>
          <Field label="Submitted">{data.dateOfAssessment}</Field>
          <Field label="Finalized">{data.finalizedAt}</Field>
        </View>

        {/* RESULT */}
        <Section title="Result">
          <View style={styles.resultRow} wrap={false}>
            <View>
              <Text style={styles.label}>Final risk level</Text>
              <Text style={[styles.resultLevel, { color: LEVEL_COLORS[data.finalLevel] }]}>
                {data.finalLevel.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.resultMeta}>
              Computed score {data.computed.score}/100 ({data.computed.level}){'\n'}
              AI suggestion: {data.aiLevel}
            </Text>
          </View>

          {data.levelJustification ? (
            <Text style={styles.justification}>{data.levelJustification}</Text>
          ) : null}

          <View style={styles.breakdownRow} wrap={false}>
            {BREAKDOWN_LABELS.map(([key, label]) => (
              <View key={key} style={styles.breakdownCell}>
                <Text style={styles.label}>{label}</Text>
                <Text style={styles.breakdownValue}>{signed(data.computed.breakdown[key])}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* SUMMARY */}
        <Section title="Summary">
          <Text>{data.review.summary}</Text>
        </Section>

        {/* RISKS */}
        <Section title={`Risks (${risks.length})`}>
          {risks.map((risk) => (
            <View key={risk.id} style={styles.item} wrap={false}>
              <View style={styles.itemHead}>
                <Text style={styles.itemTitle}>{risk.risk}</Text>
                <Text style={[styles.itemLevel, { color: LEVEL_COLORS[risk.level] }]}>{risk.level}</Text>
              </View>
              <Text style={styles.itemBody}>{risk.justification}</Text>
              <Text style={styles.itemMeta}>
                {meta(
                  risk.section,
                  `Likelihood ${risk.likelihood}`,
                  `Impact ${risk.impact}`,
                  origin(risk),
                )}
              </Text>
            </View>
          ))}
        </Section>

        {/* GAPS */}
        <Section title={`Gaps (${gaps.length})`}>
          {gaps.map((gap) => (
            <View key={gap.id} style={styles.item} wrap={false}>
              <Text>
                <Text style={{ fontFamily: 'Helvetica-Bold' }}>{gap.section}  </Text>
                {gap.issue}
              </Text>
              {origin(gap) ? <Text style={styles.itemMeta}>{origin(gap)}</Text> : null}
            </View>
          ))}
        </Section>

        {/* RECOMMENDATIONS */}
        <Section title={`Recommendations (${recommendations.length})`}>
          {recommendations.map((rec, index) => (
            <View key={rec.id} style={styles.item} wrap={false}>
              <Text style={{ fontFamily: 'Helvetica-Bold' }}>{index + 1}. {rec.action}</Text>
              <Text style={styles.itemMeta}>
                {meta(
                  `Priority ${rec.priority}`,
                  `Effort ${rec.effort}`,
                  `Addresses ${rec.relatedRisk}`,
                  origin(rec),
                )}
              </Text>
            </View>
          ))}
        </Section>

        {/* SIGN-OFF */}
        <View wrap={false}>
          <Section title="Approval and sign-off">
            <View style={styles.signGrid}>
              {([
                ['Prepared by', signOffs.preparedBy.name],
                ['Reviewed by (DPO)', signOffs.reviewedBy.name],
                ['Approved by', signOffs.approvedBy.name],
              ] as const).map(([label, name]) => (
                <View key={label} style={styles.signCell}>
                  <View style={styles.signSpace} />
                  <Text style={styles.signName}>{name}</Text>
                  <Text style={styles.label}>{label}</Text>
                  <Text style={styles.signDate}>Date: ____ / ____ / ________</Text>
                </View>
              ))}
            </View>
          </Section>
        </View>

        <Text style={styles.note}>
          Drafted with AI assistance. Each finding was reviewed, edited or rejected by Philippine Data Guardians.
        </Text>

        <View style={styles.footer} fixed>
          <Text>Privacy Impact Assessment · {data.projectName}</Text>
          <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
};