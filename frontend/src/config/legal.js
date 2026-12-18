/**
 * Business and policy facts used by the Privacy Policy, Terms of Service and
 * Delivery & Returns pages. Change them here — the pages update themselves.
 *
 * Legal details are from the GST registration certificate (REG-06).
 * Partner/proprietor names are deliberately NOT shown anywhere on the site.
 */
export const LEGAL = {
  legalName: "IC Electricals and Appliances",
  constitution: "a partnership firm",
  gstin: "18AAKFI5815P1ZP",
  // Shown only in the "Legal information" box on the Terms page (required for
  // online sellers in India). Not shown in the header, footer or home page.
  registeredAddress:
    "2nd Floor, Patwary Building, G S Road, Near Shah Petrol Pump, Ganeshguri Charialli, Dispur, Kamrup Metropolitan, Assam 781005",
  jurisdiction: "Guwahati, Assam",
  grievanceOfficer: {
    name: "", // TODO: add the grievance officer's name before launch
    title: "Grievance Officer",
  },
  lastUpdated: "9 December 2026",
};

export const POLICY = {
  deliveryArea: "Guwahati",
  deliveryTime: "1–2 business days",
  freeDeliveryAbove: 999, // fallback only: live delivery charges are set in Admin -> Delivery
  deliveryFee: 79, // fallback only (see above)
  returnDays: 7,
  reportDamageHours: 48,
  refundDays: "5–7 business days",
  grievanceAckHours: 48,
  grievanceResolveDays: 30,
};
