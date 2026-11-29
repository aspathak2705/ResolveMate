export interface SeedDepartment {
  id: string;
  name: string;
  code: string;
  description: string;
  headEmployeeId: string;
  slaHours: number;
}

export interface SeedEmployee {
  id: string;
  employeeId: string;
  fullName: string;
  workEmail: string;
  designation: string;
  departmentId: string;
  managerId: string | null;
  supervisorId: string | null;
  responsibilities: string[];
  skills: string[];
  availabilityStatus: "available" | "busy" | "on_leave" | "investigating";
  activeStatus: boolean;
  isDemoRecord: boolean;
}

export interface SeedPolicy {
  id: string;
  code: string;
  title: string;
  category: string;
  departmentId: string;
  content: string;
  maxRefundAmount: number;
  requiresSupervisorApproval: boolean;
  slaHours: number;
  isActive: boolean;
}

export const SEED_DEPARTMENTS: SeedDepartment[] = [
  {
    id: "dept_pkq",
    name: "Packing & Quality",
    code: "PKQ",
    description: "Responsible for carton integrity, fragile item cushioning, packaging protocols, and pre-shipment quality auditing.",
    headEmployeeId: "emp_pkq_001",
    slaHours: 12,
  },
  {
    id: "dept_shl",
    name: "Shipping & Logistics",
    code: "SHL",
    description: "Oversees carrier contracts, linehaul routes, tracking telematics, customs clearance, and last-mile exception investigations.",
    headEmployeeId: "emp_shl_001",
    slaHours: 18,
  },
  {
    id: "dept_csm",
    name: "Customer Service",
    code: "CSM",
    description: "Frontline escalation handling, omnichannel customer communications, voice support, and customer sentiment management.",
    headEmployeeId: "emp_csm_001",
    slaHours: 8,
  },
  {
    id: "dept_inw",
    name: "Inventory & Warehouse",
    code: "INW",
    description: "Manages physical stock verification, lot/serial tracking, warehouse damage logging, and fulfillment station audits.",
    headEmployeeId: "emp_inw_001",
    slaHours: 16,
  },
  {
    id: "dept_fnp",
    name: "Finance & Payments",
    code: "FNP",
    description: "Governs payment gateway reconciliation, dispute arbitration, chargeback defense, refund disbursements, and audit logs.",
    headEmployeeId: "emp_fnp_001",
    slaHours: 24,
  },
  {
    id: "dept_som",
    name: "Sales & Order Management",
    code: "SOM",
    description: "Supervises order entry integrity, SKU swaps, commercial contract terms, order cancellations, and replacement order dispatch.",
    headEmployeeId: "emp_som_001",
    slaHours: 14,
  },
  {
    id: "dept_mcx",
    name: "Marketing & Customer Experience",
    code: "MCX",
    description: "Monitors Net Promoter Score, CSAT trends, post-resolution customer recovery gifts, brand trust, and loyalty appeasement.",
    headEmployeeId: "emp_mcx_001",
    slaHours: 20,
  },
];

// 7 Departments * 32 Employees per department = 224 Total Employees
// We build realistic, diverse employees with hierarchical manager relations

const FIRST_NAMES = [
  "Alexander", "Beatriz", "Carlos", "Daphne", "Elias", "Fatima", "Gabriel", "Hannah",
  "Isaac", "Jocelyn", "Kendrick", "Lucia", "Marcus", "Nadia", "Oliver", "Priya",
  "Quinton", "Rosa", "Siddharth", "Tatiana", "Umar", "Valeria", "Winston", "Xiomara",
  "Yusuf", "Zara", "Amara", "Brendan", "Camila", "Darius", "Elena", "Felix"
];

const LAST_NAMES = [
  "Sterling", "Vance", "Zhao", "Mendez", "Nair", "Larsson", "Albright", "DuPont",
  "Moreau", "Chen", "Ruiz", "Takahashi", "Kabbani", "Finch", "Deshmukh", "Cross",
  "Al-Mansoor", "Rossi", "Thorne", "Raman", "Belov", "Washington", "Zhou", "Boateng",
  "Swaminathan", "El-Sayed", "O'Connor", "Tremblay", "Delgado", "Lindholm", "Volkov", "Gomez"
];

const DEPT_CONFIGS = [
  {
    deptId: "dept_pkq",
    code: "PKQ",
    roles: [
      { title: "VP of Quality & Packaging Operations", tier: "exec" },
      { title: "Quality Assurance Director", tier: "exec" },
      { title: "Packaging Engineering Manager", tier: "manager" },
      { title: "Outbound Inspection Supervisor", tier: "supervisor" },
      { title: "Fragile Goods Packaging Lead", tier: "lead" },
      { title: "Senior Seal Integrity Specialist", tier: "senior" },
      { title: "Barcode & Label Verification Lead", tier: "lead" },
      { title: "Packaging Compliance Auditor", tier: "specialist" },
      { title: "Cushioning Drop-Test Engineer", tier: "specialist" },
      { title: "Cold-Chain Thermal Packaging Lead", tier: "lead" },
      { title: "Carton Strength Inspection Specialist", tier: "specialist" },
      { title: "Hazardous Materials Packing Coordinator", tier: "coordinator" },
      { title: "Tamper-Evident Tape Quality Analyst", tier: "analyst" },
      { title: "Packaging Line 1 Quality Inspector", tier: "inspector" },
      { title: "Packaging Line 2 Quality Inspector", tier: "inspector" },
      { title: "Packaging Line 3 Quality Inspector", tier: "inspector" },
      { title: "Defect Root-Cause Analyst", tier: "analyst" },
      { title: "Return Package Damage Assessor", tier: "specialist" },
      { title: "Automated Box Erector Specialist", tier: "specialist" },
      { title: "Void Fill Optimization Analyst", tier: "analyst" },
      { title: "Eco-Packaging Compliance Specialist", tier: "specialist" },
      { title: "High-Value Jewelry Packager Lead", tier: "lead" },
      { title: "Weight Scale Calibration Tech", tier: "technician" },
      { title: "Dimensional Scan Inspector", tier: "inspector" },
      { title: "Custom Gift Packing Lead", tier: "lead" },
      { title: "Moisture Barrier Quality Inspector", tier: "inspector" },
      { title: "Pallet Wrap & Banding Specialist", tier: "specialist" },
      { title: "Shipping Label Adhesion Auditor", tier: "auditor" },
      { title: "Packing Station Audit Associate", tier: "associate" },
      { title: "Quality Control Associate - Shift A", tier: "associate" },
      { title: "Quality Control Associate - Shift B", tier: "associate" },
      { title: "Packaging Apprentice", tier: "junior" },
    ],
    skillsBase: ["ASTM D4169", "ISTA 3A Testing", "Barcode Verification", "ISO 9001", "Cushioning Dynamics", "Six Sigma Green Belt", "Tamper Forensics", "Root-Cause Analysis", "Drop Testing"],
    respBase: ["Inspect outbound carton seals", "Audit cushioning compliance for fragile goods", "Investigate transit damage reports", "Review packaging station compliance", "Calibrate high-precision weighing systems"],
  },
  {
    deptId: "dept_shl",
    code: "SHL",
    roles: [
      { title: "Director of Global Logistics", tier: "exec" },
      { title: "Freight & Carrier Operations Manager", tier: "manager" },
      { title: "Customs & Border Clearance Lead", tier: "lead" },
      { title: "Express Courier SLA Supervisor", tier: "supervisor" },
      { title: "Last-Mile Delivery Route Analyst", tier: "analyst" },
      { title: "Lost Freight Tracing Specialist", tier: "specialist" },
      { title: "LTL Freight Claims Investigator", tier: "investigator" },
      { title: "International Air Courier Coordinator", tier: "coordinator" },
      { title: "Cold Chain Transport Monitor", tier: "specialist" },
      { title: "Carrier Performance Lead", tier: "lead" },
      { title: "Port Logistics Liaison", tier: "specialist" },
      { title: "Linehaul Schedule Coordinator", tier: "coordinator" },
      { title: "Misdelivered Parcel Tracer", tier: "specialist" },
      { title: "Carrier Contract Dispute Analyst", tier: "analyst" },
      { title: "Dangerous Goods Freight Specialist", tier: "specialist" },
      { title: "Urban Hub Distribution Dispatcher", tier: "dispatcher" },
      { title: "Cross-Dock Operations Supervisor", tier: "supervisor" },
      { title: "GPS Telematics Exception Investigator", tier: "investigator" },
      { title: "Weather Delays Logistics Planner", tier: "planner" },
      { title: "Postal Service Liaison Specialist", tier: "specialist" },
      { title: "Stolen Cargo Investigation Lead", tier: "lead" },
      { title: "Failed Delivery Reschedule Specialist", tier: "specialist" },
      { title: "Freight Bill Audit Specialist", tier: "auditor" },
      { title: "Export Sanctions Compliance Officer", tier: "compliance" },
      { title: "Bespoke Courier Dispatcher", tier: "dispatcher" },
      { title: "Return Logistics Route Coordinator", tier: "coordinator" },
      { title: "Consolidated Shipment Specialist", tier: "specialist" },
      { title: "Shipping Manifest Auditor", tier: "auditor" },
      { title: "Regional Dispatch Associate - Midwest", tier: "associate" },
      { title: "Regional Dispatch Associate - West Coast", tier: "associate" },
      { title: "Regional Dispatch Associate - East Coast", tier: "associate" },
      { title: "Logistics Fleet Assistant", tier: "junior" },
    ],
    skillsBase: ["Carrier API Telematics", "Customs Tariffs", "Incoterms 2020", "Last-Mile GPS Routing", "LTL Freight Claims", "Hazardous Material Shipping", "Route Optimization", "SLA Arbitration"],
    respBase: ["Coordinate lost package searches with FedEx/UPS", "Investigate delayed linehaul transit times", "Process shipping insurance indemnification", "Manage proof of delivery (POD) dispute claims"],
  },
  {
    deptId: "dept_csm",
    code: "CSM",
    roles: [
      { title: "VP of Customer Experience", tier: "exec" },
      { title: "Customer Escalations Director", tier: "exec" },
      { title: "Tier-3 Resolution Operations Manager", tier: "manager" },
      { title: "Executive Escalation Supervisor", tier: "supervisor" },
      { title: "VIP & Enterprise Client Advocate", tier: "lead" },
      { title: "Voice Support Quality Lead", tier: "lead" },
      { title: "Multichannel Chat Resolution Specialist", tier: "specialist" },
      { title: "Customer Dispute Mediation Specialist", tier: "specialist" },
      { title: "Customer Sentiment Analyst", tier: "analyst" },
      { title: "Senior Resolution Specialist - Damaged Goods", tier: "senior" },
      { title: "Senior Resolution Specialist - Billing Complaints", tier: "senior" },
      { title: "Senior Resolution Specialist - Delivery Delays", tier: "senior" },
      { title: "Customer Retention Advisor", tier: "specialist" },
      { title: "High-Priority Response Coordinator", tier: "coordinator" },
      { title: "Social Media Complaint Responder", tier: "specialist" },
      { title: "Customer Apology Credit Specialist", tier: "specialist" },
      { title: "Customer Experience Training Lead", tier: "lead" },
      { title: "Voice Agent Quality Auditor", tier: "auditor" },
      { title: "Customer Triage Specialist - Shift 1", tier: "specialist" },
      { title: "Customer Triage Specialist - Shift 2", tier: "specialist" },
      { title: "Customer Service Team Lead - Inbound", tier: "lead" },
      { title: "Customer Service Team Lead - Outbound", tier: "lead" },
      { title: "Fraudulent Complaint Verification Specialist", tier: "specialist" },
      { title: "Customer Satisfaction Survey Analyst", tier: "analyst" },
      { title: "VIP Desk Associate", tier: "associate" },
      { title: "Customer Escalation Associate", tier: "associate" },
      { title: "Live Chat Support Specialist", tier: "specialist" },
      { title: "Support Ticket Router", tier: "coordinator" },
      { title: "Customer Service Representative - Level 2", tier: "associate" },
      { title: "Customer Service Representative - Level 1", tier: "associate" },
      { title: "Bilingual Support Representative", tier: "associate" },
      { title: "Customer Support Trainee", tier: "junior" },
    ],
    skillsBase: ["De-escalation Techniques", "Omnichannel Ticketing", "CSAT Optimization", "Crisis Communications", "Active Listening", "Zendesk/Salesforce", "Customer Lifetime Value Modeling"],
    respBase: ["Handle high-urgency customer complaints", "Authorize goodwill concessions within tier limits", "Conduct voice follow-ups for unresolved disputes", "Coordinate cross-departmental customer updates"],
  },
  {
    deptId: "dept_inw",
    code: "INW",
    roles: [
      { title: "VP of Warehouse & Fulfillment", tier: "exec" },
      { title: "Fulfillment Center General Manager", tier: "manager" },
      { title: "Inventory Reconciliation Supervisor", tier: "supervisor" },
      { title: "Cycle Count & Discrepancy Lead", tier: "lead" },
      { title: "High-Value Vault Custodian", tier: "specialist" },
      { title: "Warehouse Management System (WMS) Lead", tier: "lead" },
      { title: "Stock Shortage Investigator", tier: "investigator" },
      { title: "Returned Goods Triage Lead", tier: "lead" },
      { title: "Lot & Expiry Date Quality Auditor", tier: "auditor" },
      { title: "Aisle Audit Specialist - Electronics", tier: "specialist" },
      { title: "Aisle Audit Specialist - Apparel", tier: "specialist" },
      { title: "Aisle Audit Specialist - Home Goods", tier: "specialist" },
      { title: "Picking Bin Discrepancy Tracer", tier: "specialist" },
      { title: "Damaged Stock Quarantine Officer", tier: "officer" },
      { title: "Pallet Inventory Controller", tier: "controller" },
      { title: "Warehouse RFID Scanning Specialist", tier: "specialist" },
      { title: "RMA Restocking Lead", tier: "lead" },
      { title: "Fulfillment Quality Lead - Zone A", tier: "lead" },
      { title: "Fulfillment Quality Lead - Zone B", tier: "lead" },
      { title: "Forklift Safety & Stock Auditor", tier: "auditor" },
      { title: "Shrinkage & Loss Prevention Investigator", tier: "investigator" },
      { title: "Bulk Storage Inventory Analyst", tier: "analyst" },
      { title: "Automated Carousel Tech", tier: "technician" },
      { title: "Inventory Staging Coordinator", tier: "coordinator" },
      { title: "Cross-Dock Receiving Inspector", tier: "inspector" },
      { title: "Inventory Control Associate - Shift 1", tier: "associate" },
      { title: "Inventory Control Associate - Shift 2", tier: "associate" },
      { title: "Warehouse Stock Associate - Shift A", tier: "associate" },
      { title: "Warehouse Stock Associate - Shift B", tier: "associate" },
      { title: "RMA Sorting Associate", tier: "associate" },
      { title: "Inventory Bin Replenishment Associate", tier: "associate" },
      { title: "Warehouse Fulfillment Apprentice", tier: "junior" },
    ],
    skillsBase: ["Manhattan WMS", "Cycle Counting", "Shrinkage Analysis", "RFID Asset Tracking", "OSHA Compliance", "Barcode Scanning Audits", "Physical Stock Reconciliation"],
    respBase: ["Perform emergency bin count audits for missing item complaints", "Quarantine suspected batch-defect inventory", "Verify warehouse shelf discrepancy logs", "Inspect physical returns for restocking"],
  },
  {
    deptId: "dept_fnp",
    code: "FNP",
    roles: [
      { title: "Chief Financial Controller", tier: "exec" },
      { title: "Disputes & Payment Gateway Manager", tier: "manager" },
      { title: "Chargeback Defense Lead", tier: "lead" },
      { title: "Senior Refund Settlement Analyst", tier: "senior" },
      { title: "Merchant Account Audit Supervisor", tier: "supervisor" },
      { title: "Billing Discrepancy Investigator", tier: "investigator" },
      { title: "Stripe & PayPal Gateway Liaison", tier: "specialist" },
      { title: "Credit Card Interchange Compliance Specialist", tier: "specialist" },
      { title: "Customer Compensation Auditor", tier: "auditor" },
      { title: "Store Credit & Ledger Accountant", tier: "accountant" },
      { title: "Fraud Prevention & Chargeback Specialist", tier: "specialist" },
      { title: "Overcharge Claim Resolution Specialist", tier: "specialist" },
      { title: "Foreign Exchange Settlement Analyst", tier: "analyst" },
      { title: "Tax Exemption Dispute Specialist", tier: "specialist" },
      { title: "Subscription Billing Recovery Lead", tier: "lead" },
      { title: "Accounts Receivable Dispute Specialist", tier: "specialist" },
      { title: "Wire & ACH Reversal Specialist", tier: "specialist" },
      { title: "Financial Crime & AML Analyst", tier: "analyst" },
      { title: "Corporate Concession Audit Lead", tier: "lead" },
      { title: "Senior Ledger Reconciliation Clerk", tier: "senior" },
      { title: "Financial Authorization Specialist", tier: "specialist" },
      { title: "Payment Dispute Arbitrator", tier: "specialist" },
      { title: "Refund Batch Processing Lead", tier: "lead" },
      { title: "Escalated Credit Memo Accountant", tier: "accountant" },
      { title: "Internal Financial Controls Auditor", tier: "auditor" },
      { title: "Payment Settlement Clerk - Level 2", tier: "associate" },
      { title: "Payment Settlement Clerk - Level 1", tier: "associate" },
      { title: "Billing Support Associate", tier: "associate" },
      { title: "Refund Verification Associate", tier: "associate" },
      { title: "Payment Gateway Monitoring Clerk", tier: "associate" },
      { title: "Ledger Data Entry Associate", tier: "associate" },
      { title: "Junior Finance Assistant", tier: "junior" },
    ],
    skillsBase: ["Chargeback Representation", "Stripe API", "PCI-DSS", "GAAP Compliance", "General Ledger Reconciliation", "ACH Wire Reversals", "Fraud Scoring Models"],
    respBase: ["Execute permitted customer refunds above system threshold", "Defend chargebacks with verified investigation evidence", "Reconcile duplicate charge and billing discrepancies", "Audit supervisory approval limits"],
  },
  {
    deptId: "dept_som",
    code: "SOM",
    roles: [
      { title: "VP of Enterprise Commercial Operations", tier: "exec" },
      { title: "Order Fulfillment & EDI Manager", tier: "manager" },
      { title: "Contractual SLA & Order Policy Lead", tier: "lead" },
      { title: "B2B Order Discrepancy Supervisor", tier: "supervisor" },
      { title: "Replacement Order Authorization Specialist", tier: "specialist" },
      { title: "Return Merchandise Authorization (RMA) Lead", tier: "lead" },
      { title: "SKU Modification & Cancellation Specialist", tier: "specialist" },
      { title: "Order Splitting & Backorder Coordinator", tier: "coordinator" },
      { title: "Key Account Order Concierge", tier: "specialist" },
      { title: "Commercial Contract Compliance Lead", tier: "lead" },
      { title: "Enterprise Pricing Dispute Specialist", tier: "specialist" },
      { title: "Out-of-Stock Product Substitution Lead", tier: "lead" },
      { title: "E-Commerce Cart Anomaly Investigator", tier: "investigator" },
      { title: "B2B Purchase Order Reconciliation Lead", tier: "lead" },
      { title: "Direct-to-Consumer Order Auditor", tier: "auditor" },
      { title: "Order Routing Exception Specialist", tier: "specialist" },
      { title: "Pre-Order Fulfillment Coordinator", tier: "coordinator" },
      { title: "Wholesale Return Policy Specialist", tier: "specialist" },
      { title: "Dropship Vendor Order Liaison", tier: "specialist" },
      { title: "Commercial Discount Dispute Analyst", tier: "analyst" },
      { title: "Order Modification Specialist - Team A", tier: "specialist" },
      { title: "Order Modification Specialist - Team B", tier: "specialist" },
      { title: "Expedited Replacement Order Lead", tier: "lead" },
      { title: "Sales Channel Discrepancy Analyst", tier: "analyst" },
      { title: "Customer Account Order Auditor", tier: "auditor" },
      { title: "Order Desk Associate - Enterprise", tier: "associate" },
      { title: "Order Desk Associate - Consumer", tier: "associate" },
      { title: "RMA Processing Associate", tier: "associate" },
      { title: "Order Dispatch Associate", tier: "associate" },
      { title: "Order Status Verification Clerk", tier: "associate" },
      { title: "Order Data Validation Clerk", tier: "associate" },
      { title: "Junior Order Entry Assistant", tier: "junior" },
    ],
    skillsBase: ["EDI 850/855/856", "ERP Order Lifecycle", "Contract Dispute Resolution", "RMA Management", "B2B SLA Enforcement", "SKU Mapping", "Backorder Prioritization"],
    respBase: ["Issue high-priority replacement orders", "Modify erroneous order line items before fulfillment lock", "Resolve B2B contract delivery disputes", "Validate return merchandise authorizations (RMA)"],
  },
  {
    deptId: "dept_mcx",
    code: "MCX",
    roles: [
      { title: "Chief Brand & Customer Engagement Officer", tier: "exec" },
      { title: "Voice of Customer (VoC) Insights Manager", tier: "manager" },
      { title: "Brand Reputation & Social Escalation Lead", tier: "lead" },
      { title: "Customer Retention & Loyalty Supervisor", tier: "supervisor" },
      { title: "Post-Resolution CSAT Analyst", tier: "analyst" },
      { title: "Customer Recovery Gifting Specialist", tier: "specialist" },
      { title: "VIP Loyalty Tier Exception Lead", tier: "lead" },
      { title: "Public Review & Trustpilot Response Lead", tier: "lead" },
      { title: "Customer Journey Pain-Point Investigator", tier: "investigator" },
      { title: "Customer Loyalty Points Restoration Specialist", tier: "specialist" },
      { title: "Brand Goodwill Appeasement Coordinator", tier: "coordinator" },
      { title: "Influencer Order Complaint Liaison", tier: "specialist" },
      { title: "Customer Attrition Risk Specialist", tier: "specialist" },
      { title: "Promotional Code Dispute Specialist", tier: "specialist" },
      { title: "CSAT Survey Feedback Coordinator", tier: "coordinator" },
      { title: "Customer Experience Quality Auditor", tier: "auditor" },
      { title: "Social Media Incident Responder - Shift 1", tier: "specialist" },
      { title: "Social Media Incident Responder - Shift 2", tier: "specialist" },
      { title: "Customer Loyalty Escalation Specialist", tier: "specialist" },
      { title: "Customer Journey Analytics Lead", tier: "lead" },
      { title: "Customer Outreach Program Specialist", tier: "specialist" },
      { title: "Brand Advocate Community Manager", tier: "manager" },
      { title: "Customer Surprise & Delight Lead", tier: "lead" },
      { title: "Negative Sentiment Outreach Specialist", tier: "specialist" },
      { title: "VIP Member Concierge Specialist", tier: "specialist" },
      { title: "Loyalty Tier Support Associate", tier: "associate" },
      { title: "Customer Feedback Data Analyst", tier: "analyst" },
      { title: "Review Response Associate", tier: "associate" },
      { title: "Promotional Exceptions Clerk", tier: "associate" },
      { title: "Community Moderation Associate", tier: "associate" },
      { title: "CSAT Outreach Associate", tier: "associate" },
      { title: "Customer Experience Intern", tier: "junior" },
    ],
    skillsBase: ["Net Promoter Score (NPS)", "Sentiment Analysis", "Crisis Brand Management", "Trustpilot Reputation", "Customer Retention Programs", "VIP Gifting Policies"],
    respBase: ["Review high-churn customer complaint histories", "Dispatch branded recovery gifts to disgruntled customers", "Mitigate viral public review escalations", "Restore deducted loyalty points during disputed orders"],
  },
];

export function generateSeedEmployees(): SeedEmployee[] {
  const employees: SeedEmployee[] = [];
  const statusOptions: Array<SeedEmployee["availabilityStatus"]> = [
    "available", "available", "available", "busy", "available", "investigating", "on_leave"
  ];

  DEPT_CONFIGS.forEach((dept, deptIdx) => {
    let deptHeadId: string | null = null;
    let deptManagerId: string | null = null;
    let deptSupervisorId: string | null = null;

    dept.roles.forEach((roleInfo, index) => {
      const idNum = String(index + 1).padStart(3, "0");
      const empId = `emp_${dept.code.toLowerCase()}_${idNum}`;
      const codeId = `EMP-${dept.code}-${idNum}`;
      
      const firstName = FIRST_NAMES[(index + deptIdx * 5) % FIRST_NAMES.length];
      const lastName = LAST_NAMES[(index * 7 + deptIdx * 11) % LAST_NAMES.length];
      const fullName = `${firstName} ${lastName}`;
      const workEmail = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${dept.code.toLowerCase()}${idNum}@resolvemate.internal`;

      let managerId: string | null = null;
      let supervisorId: string | null = null;

      if (index === 0) {
        // VP / Executive Head
        deptHeadId = empId;
      } else if (index === 1 || index === 2) {
        // Directors / Managers report to VP
        managerId = deptHeadId;
        deptManagerId = empId;
      } else if (index === 3 || index === 4) {
        // Supervisors report to Manager
        managerId = deptManagerId || deptHeadId;
        supervisorId = deptHeadId;
        deptSupervisorId = empId;
      } else {
        // Leads, Specialists, Associates report to Supervisor / Manager
        managerId = deptSupervisorId || deptManagerId || deptHeadId;
        supervisorId = deptManagerId || deptHeadId;
      }

      // Pick realistic skills and responsibilities
      const skills = [
        dept.skillsBase[index % dept.skillsBase.length],
        dept.skillsBase[(index + 2) % dept.skillsBase.length],
        dept.skillsBase[(index + 4) % dept.skillsBase.length],
        "Enterprise Resolution Teammate",
      ];

      const responsibilities = [
        dept.respBase[index % dept.respBase.length],
        dept.respBase[(index + 1) % dept.respBase.length],
        `Execute departmental protocol compliance for ${roleInfo.title}`,
      ];

      const availability = statusOptions[(index * 3) % statusOptions.length];

      employees.push({
        id: empId,
        employeeId: codeId,
        fullName,
        workEmail,
        designation: roleInfo.title,
        departmentId: dept.deptId,
        managerId,
        supervisorId,
        responsibilities,
        skills,
        availabilityStatus: availability,
        activeStatus: true,
        isDemoRecord: true,
      });
    });
  });

  return employees;
}

export const SEED_POLICIES: SeedPolicy[] = [
  // Packing & Quality
  {
    id: "pol_pkq_01",
    code: "POL-PKQ-001",
    title: "Fragile Goods Packaging Defect Replacement Threshold",
    category: "quality_escalation",
    departmentId: "dept_pkq",
    content: "If inspection confirms packaging rupture or void fill shortage resulting in damaged goods, immediate replacement authorization is pre-approved for orders up to $250 without supervisor escalation.",
    maxRefundAmount: 250,
    requiresSupervisorApproval: false,
    slaHours: 12,
    isActive: true,
  },
  {
    id: "pol_pkq_02",
    code: "POL-PKQ-002",
    title: "Batch Quarantine and High-Value Damage Protocol",
    category: "quality_quarantine",
    departmentId: "dept_pkq",
    content: "When three or more identical product damages are logged within 48 hours, the Packing Lead must quarantine the lot number and initiate supplier defect review. Concessions exceeding $500 require Supervisor approval.",
    maxRefundAmount: 1500,
    requiresSupervisorApproval: true,
    slaHours: 24,
    isActive: true,
  },

  // Shipping & Logistics
  {
    id: "pol_shl_01",
    code: "POL-SHL-001",
    title: "Carrier Lost-in-Transit (LIT) Declaration Window",
    category: "shipping_claim",
    departmentId: "dept_shl",
    content: "A package with no telematics scan update for 5 consecutive business days may be declared Lost In Transit. Automatic replacement or refund up to $300 is authorized immediately.",
    maxRefundAmount: 300,
    requiresSupervisorApproval: false,
    slaHours: 18,
    isActive: true,
  },
  {
    id: "pol_shl_02",
    code: "POL-SHL-002",
    title: "Carrier Porch Theft & Misdelivery Exception",
    category: "shipping_claim",
    departmentId: "dept_shl",
    content: "Customer disputing delivery where carrier photo GPS coordinates differ by >50 meters qualifies for instant no-fault reshipment. Orders over $400 require Carrier Operations Manager sign-off.",
    maxRefundAmount: 1000,
    requiresSupervisorApproval: true,
    slaHours: 18,
    isActive: true,
  },

  // Customer Service
  {
    id: "pol_csm_01",
    code: "POL-CSM-001",
    title: "Immediate Goodwill Concession Allowance",
    category: "customer_appeasement",
    departmentId: "dept_csm",
    content: "Resolution agents may issue store credits or instant appeasements up to $50 for severe service delays without prior manager review.",
    maxRefundAmount: 50,
    requiresSupervisorApproval: false,
    slaHours: 4,
    isActive: true,
  },
  {
    id: "pol_csm_02",
    code: "POL-CSM-002",
    title: "VIP Expedited Resolution Guarantee",
    category: "vip_resolution",
    departmentId: "dept_csm",
    content: "VIP customers with verified complaint of late delivery or defect receive priority next-flight courier replacement and a 20% courtesy credit.",
    maxRefundAmount: 750,
    requiresSupervisorApproval: true,
    slaHours: 6,
    isActive: true,
  },

  // Inventory & Warehouse
  {
    id: "pol_inw_01",
    code: "POL-INW-001",
    title: "Warehouse Discrepancy Cycle Count Escalation",
    category: "inventory_audit",
    departmentId: "dept_inw",
    content: "When customer reports missing items from multi-pack, warehouse bin must undergo blind cycle count within 8 hours before supplier chargeback is issued.",
    maxRefundAmount: 200,
    requiresSupervisorApproval: false,
    slaHours: 8,
    isActive: true,
  },

  // Finance & Payments
  {
    id: "pol_fnp_01",
    code: "POL-FNP-001",
    title: "Duplicate Charge Automatic Reversal SLA",
    category: "billing_issue",
    departmentId: "dept_fnp",
    content: "System verified duplicate authorization holds must be voided within 4 hours. No fee or penalty to customer.",
    maxRefundAmount: 2500,
    requiresSupervisorApproval: false,
    slaHours: 4,
    isActive: true,
  },
  {
    id: "pol_fnp_02",
    code: "POL-FNP-002",
    title: "Chargeback Pre-Arbitration Settlement Limit",
    category: "chargeback_defense",
    departmentId: "dept_fnp",
    content: "Disputes under active bank arbitration where our evidence demonstrates carrier delivery proof may be refunded up to $1,000 upon supervisor authorization to avoid merchant penalty ratios.",
    maxRefundAmount: 1000,
    requiresSupervisorApproval: true,
    slaHours: 24,
    isActive: true,
  },

  // Sales & Order Management
  {
    id: "pol_som_01",
    code: "POL-SOM-001",
    title: "Order Intercept and Modification Window",
    category: "order_modification",
    departmentId: "dept_som",
    content: "Customer cancellation requests received within 60 minutes of checkout must be halted electronically before pallet wrapping. No cancellation fee applies.",
    maxRefundAmount: 5000,
    requiresSupervisorApproval: false,
    slaHours: 2,
    isActive: true,
  },

  // Marketing & Customer Experience
  {
    id: "pol_mcx_01",
    code: "POL-MCX-001",
    title: "Social Escalation CSAT Recovery Gift Allowance",
    category: "brand_reputation",
    departmentId: "dept_mcx",
    content: "Publicly escalated complaints receiving resolution may be accompanied by a $35 branded gift box or complimentary annual membership extension.",
    maxRefundAmount: 100,
    requiresSupervisorApproval: false,
    slaHours: 12,
    isActive: true,
  },
];

export const DEMO_USERS = [
  {
    id: "usr_admin_01",
    email: "admin@resolvemate.internal",
    name: "Eleanor Vance (VP Quality & Admin)",
    role: "administrator" as const,
    passwordHash: "$2a$10$wT8KzE7mP2eB9u2QY31K.eVxI7QyXmQjKqgL7mX8Oq5l1N7G0bC2G", // password123
    employeeId: "EMP-PKQ-001",
    departmentId: "dept_pkq",
  },
  {
    id: "usr_supervisor_01",
    email: "supervisor.shipping@resolvemate.internal",
    name: "Dominic Zhao (Logistics Supervisor)",
    role: "supervisor" as const,
    passwordHash: "$2a$10$wT8KzE7mP2eB9u2QY31K.eVxI7QyXmQjKqgL7mX8Oq5l1N7G0bC2G",
    employeeId: "EMP-SHL-002",
    departmentId: "dept_shl",
  },
  {
    id: "usr_employee_01",
    email: "employee.cs@resolvemate.internal",
    name: "Julian Thorne (Senior Resolution Specialist)",
    role: "employee" as const,
    passwordHash: "$2a$10$wT8KzE7mP2eB9u2QY31K.eVxI7QyXmQjKqgL7mX8Oq5l1N7G0bC2G",
    employeeId: "EMP-CSM-004",
    departmentId: "dept_csm",
  },
  {
    id: "usr_customer_01",
    email: "sarah.jenkins@acmecorp.com",
    name: "Sarah Jenkins",
    role: "customer" as const,
    passwordHash: "$2a$10$wT8KzE7mP2eB9u2QY31K.eVxI7QyXmQjKqgL7mX8Oq5l1N7G0bC2G",
    employeeId: null,
    departmentId: null,
  },
];
