import LegalLayout, { ADDRESS, COMPANY, EMAIL, type LegalSection } from "../components/LegalLayout";

const sections: LegalSection[] = [
  ["Who we are", `${COMPANY}, ${ADDRESS}, operates the Automated PIA Service. This notice explains how we process personal data under the Data Privacy Act of 2012 (RA 10173). For assessment content your organization submits about other people, your organization decides why it is processed, and we process it on its behalf.`],
  ["Data we collect", ["Account details: name, work email, organization and role.", "Sign-in data, including basic profile details from Google if you use it.", "Subscription and payment records.", "Assessment content and files you submit.", "Activity and technical logs, such as actions taken, IP address and browser type."]],
  ["Why we process it, and our basis", ["To create your account and provide your plan: performance of our contract.", "To keep billing and tax records: legal obligation.", "To secure, audit and improve the service: legitimate interests.", "To send optional marketing: your consent, which you can withdraw."]],
  ["Who receives it", "Authorized staff and reviewers, and service providers acting for us, including Supabase, Google (for Google sign-in) and [payment processor and hosting provider]. We may disclose data when the law requires it. We do not sell personal data."],
  ["Transfers outside the Philippines", "Some providers may process data abroad. [List the countries and safeguards.]"],
  ["Retention", "[State how long you keep account data, assessments, logs and payment records.] We then delete or anonymize the data."],
  ["Security", "We use organizational, physical and technical measures, such as access controls and encryption in transit, to protect personal data. We notify you and the National Privacy Commission of breaches as the law requires."],
  ["Your rights", ["To be informed and to access your data.", "To object to processing or withdraw consent.", "To correct inaccurate data.", "To have data erased or blocked.", "To data portability and to claim damages.", "To file a complaint with the National Privacy Commission (privacy.gov.ph)."]],
  ["Cookies and browser storage", "We use cookies or browser storage needed to keep you signed in and remember your preferences and selected plan. [Describe any analytics tools.]"],
  ["Changes and contact", `We will post updates here and notify you of material changes. To exercise your rights, contact our Data Protection Officer at ${EMAIL}.`],
];

export const PrivacyPage = () => <LegalLayout title="Privacy Notice" sections={sections} />;
export default PrivacyPage;