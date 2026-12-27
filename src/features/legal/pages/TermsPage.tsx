import LegalLayout, { COMPANY, EMAIL, type LegalSection } from "../components/LegalLayout";

const sections: LegalSection[] = [
  ["Acceptance", `These Terms govern your use of the Automated PIA Service provided by ${COMPANY}. By creating an account or using the service, you agree to them. If you act for an organization, you confirm you may bind it.`],
  ["The service", "The service helps you prepare, submit and review Privacy Impact Assessments. Results and certificates are based on the information you provide. They are not legal advice and do not guarantee compliance with any law."],
  ["Accounts", "Give accurate information, keep your login details secure and tell us promptly about any unauthorized use. You are responsible for activity under your account."],
  ["Subscriptions and payment", "Plan features, price and billing period are shown before you pay. [State the renewal, cancellation, price change, tax and refund terms here.] Nothing here limits your rights under Philippine consumer laws."],
  ["Acceptable use", ["Do not break any law or infringe others' rights.", "Do not access accounts or data that are not yours.", "Do not disrupt, probe or reverse engineer the service.", "Do not upload malware or falsify assessments or certificates."]],
  ["Your content", "You keep ownership of what you submit. You allow us to process it only to provide, secure and support the service. You confirm you have the right to share any personal data in it."],
  ["Our property", `The software, templates and branding belong to ${COMPANY} or its licensors.`],
  ["Suspension and termination", "You may stop using the service at any time. We may suspend accounts that breach these Terms or put the service at risk. [State how long users can export their data after termination.]"],
  ["Liability", "To the extent the law allows, we are not liable for indirect or consequential loss, and our total liability is limited to the fees you paid in the 12 months before the claim."],
  ["Changes and governing law", "We will notify you of material changes before they take effect. These Terms are governed by the laws of the Republic of the Philippines. [State the venue for disputes.]"],
  ["Contact", `Questions about these Terms: ${EMAIL}`],
];

export const TermsPage = () => <LegalLayout title="Terms of Service" sections={sections} />;
export default TermsPage;