// The standard set of documents every employee must submit during onboarding.
// The employee's uploaded documents are matched to these by name (case-insensitive),
// so uploading via the checklist sets documentName to the exact label below.
export const REQUIRED_DOCUMENTS = [
  { key: "id_proof", label: "ID Proof" },
  { key: "address_proof", label: "Address Proof" },
  { key: "pan_tax", label: "PAN / Tax ID" },
  { key: "education", label: "Educational Certificate" },
  { key: "bank", label: "Bank Details" },
];

const norm = (s) => (s || "").trim().toLowerCase();

// Status values: "VERIFIED" | "PENDING" | "REJECTED" | "NOT_UPLOADED"
export function computeRequiredDocStatus(documents = []) {
  return REQUIRED_DOCUMENTS.map((req) => {
    // If multiple were uploaded for the same type (e.g. after an "Edit"),
    // use the most recent one (highest id) so the latest status is shown.
    const matches = documents.filter((d) => norm(d.documentName) === norm(req.label));
    const match = matches.length
      ? matches.reduce((a, b) => ((a.id || 0) > (b.id || 0) ? a : b))
      : null;
    return {
      ...req,
      status: match ? match.verificationStatus || "PENDING" : "NOT_UPLOADED",
      document: match || null,
    };
  });
}

// Required docs that still need the employee to act (not uploaded, or rejected).
export function getPendingRequiredDocs(documents = []) {
  return computeRequiredDocStatus(documents).filter(
    (r) => r.status === "NOT_UPLOADED" || r.status === "REJECTED"
  );
}
