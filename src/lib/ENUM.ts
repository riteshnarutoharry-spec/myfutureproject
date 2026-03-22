export enum Sample {
  SAMPLE = "SAMPLE",
}
//  DT and CFA
export enum USERROLES {
  DT = "DT",
  ADMIN = "admin",
  VIEWER = "viewer",
  COMPANYUSER = "CompanyUser",
  DISTRIBUTOR = "Distributor",
  CUSTOMER = "Customer",
  CFA = "Cfa",
  AUDITOR = "Auditor",
  SUPERADMIN = "SuperAdmin",
  COMPANYADMIN = "CompanyAdmin",
  DISTRIBUTIONADMIN = "DistributionAdmin",
  INSTRAADMIN = "InstraAdmin",
}

export enum STATUS {
  "PENDING_APPROVAL" = 9,
  "EXPIRED" = 11,
  "INCART" = 12,
  "DELETED" = 13,
  "PLACED" = 14,
  "SUBMITTED" = 15,
  "HOLD" = 16,
  "PROCESSING" = 17,
  "NOT_ONBOARDED" = 18,
  "UNVERIFIED" = 19,
  "ONBOARDED" = 20,
  "INACTIVE" = 10,
  "CANCELLED" = 8,
  "ACCEPTED" = 1,
  "APPROVED" = 2,
  "CONFIRM" = 3,
  "DRAFT" = 4,
  "PENDING" = 5,
  "REJECTED" = 6,
  "ACTIVE" = 7,
  "REASSIGNED" = 21,
}

export enum ACTIONS {
  "CREATE" = "CREATE",
  "RENEW" = "RENEW",
  "EDIT" = "EDIT",
  "EDITICON" = "EDITICON",
  "PENDING" = "PENDING",
  "APPROVED" = "APPROVED",
  "INACTIVE" = "INACTIVE",
  "ACTIVE" = "ACTIVE",
  "REJECTED" = "REJECTED",
  "REINITIATE" = "REINITIATE",
}

export enum GROUPUPDATEACTIONS {
  "ADDPRODUCT" = "addProduct",
  "PRODUCTSWAPPING" = "productSwapping",
  "SUPPLYMODE" = "supplymode",
  "UPDATEDISCOUNT" = "updatediscount",
  "PRODUCTEXCEPTION" = "productexception",
  "QUOTATIONGENERATION" = "quotationGeneration",
  "REPLACESTOCKIEST" = "replacestockiest",
}

export enum BackendServiceURL {
  USER_MANAGEMENT = "/user-management",
  RATE_CONTRACT = "/rate-contract",
  ORDERS = "/orders",
  CATALOG = "/catalog",
  APPROVAL = "/approval",
  CLAIMS = "/claims",
}

export enum CustomerActions {
  APPROVE = "APPROVE",
  VERIFY = "VERIFY",
  LINK_DT = "LINK_DT",
  BLOCK = "BLOCK",
  UNBLOCK = "UNBLOCK",
  ONBOARD = "ONBOARD",
  REJECT = "REJECT",
  SENDBACK = "SENDBACK",
}

export enum UPSERTMARGINTYPE {
  dIV_DISCOUNT = "div_discount",
  CEO_THRESHOLD = "ceo_threshold",
}

export enum ApprovalAction {
  APPROVE = "APPROVE",
  REJECT = "REJECT",
  MODIFY = "MODIFY",
  HOLD = "HOLD",
  SENDBACK = "SENDBACK",
}

export enum USERSUBROLES {
  MR = "MR",
  FLM = "FLM",
  SLM = "SLM",
  TLM = "TLM",
  NSM = "NSM",
  SBU = "SBU",
  GSBU = "GSBU",
  CLUSTERHEAD = "Cluster Head",
  CEO = "CEO",
  DISTRIBUTION = "Distribution Member",
  INSTRAMEMBER = "Instra Member",
}

export enum CLAIMSUBTABENUM {
  MANUAL = "1",
  CLEAN = "2",
  MISMATCH = "3",
}

export enum CustomerWaitingForApprovalTabEnum {
  NEW = "NEW",
  GROUPCHANGED = "GROUP_CHANGED",
  EDITED = "EDITED",
  EXISTING = "EXISTING",
}

export enum MODULE_NAME_CLAIMMODE {
  NETRATE = "NETRATE_CLAIM_WORKFLOW",
  CHARGEBACK = "CHARGEBACK_CLAIM_WORKFLOW",
  MISSED_CHARGEBACK = "MISSED_CHARGEBACK_CLAIM_WORKFLOW",
  RAISE_DISPUTE_CHARGEBACK = "RAISE_DISPUTE_CHARGEBACK_CLAIM_WORKFLOW",
  MISSED_NETRATE = "MISSED_NETRATE_CLAIM_WORKFLOW",
  RAISE_DISPUTE_NETRATE = "RAISE_DISPUTE_NETRATE_CLAIM_WORKFLOW",
}

export enum STATUSNAME {
  "PENDING_APPROVAL" = "PENDING_APPROVAL",
  "EXPIRED" = "EXPIRED",
  "INCART" = "INCART",
  "DELETED" = "DELETED",
  "PLACED" = "PLACED",
  "SUBMITTED" = "SUBMITTED",
  "HOLD" = "HOLD",
  "PROCESSING" = "PROCESSING",
  "NOT_ONBOARDED" = "NOT_ONBOARDED",
  "UNVERIFIED" = "UNVERIFIED",
  "ONBOARDED" = "ONBOARDED",
  "INACTIVE" = "INACTIVE",
  "CANCELLED" = "CANCELLED",
  "ACCEPTED" = "ACCEPTED",
  "APPROVED" = "APPROVED",
  "CONFIRM" = "CONFIRM",
  "DRAFT" = "DRAFT",
  "PENDING" = "PENDING",
  "REJECTED" = "REJECTED",
  "ACTIVE" = "ACTIVE",
  "EXPIRING_SOON" = "EXPIRING_SOON",
  "REASSIGNED" = "REASSIGNED",
}

export enum CustomerTypeName {
  PHARMACY_CHEMIST_MEDICAL_STORE = "Pharmacy/Chemist/Medical store",
  HOSPITAL = "Hospital",
  DOCTOR_CLINIC = "Doctor/Clinic",
}

export enum CustomerCategoryName {
  ONLY_RETAIL = "Only Retail",
  ONLY_WHOLESALER = "Only Wholesaler",
  RETAIL_CUM_WHOLESALER = "Retail Cum Wholesaler",

  PRIVATE = "Private",
  GOVT = "Govt",
}

export enum CustomerSubcategoryName {
  PRIVATE_INDIVIDUAL_HOSPITAL = "Private - Individual Hospital",
  PRIVATE_GROUP_HOSPITAL_CBU = "Private - Group Hospital/CBU",
}

export enum WORKFLOWSTATUS {
  INPROGRESS = "IN_PROGRESS",
  PENDING = "PENDING",
}

export enum WORKFLOWAPPROVERTYPE {
  INITIATOR = "INITIATOR",
  ROLE = "ROLE",
  FINALSTATUS = "FINAL_STATUS",
}

export enum CLAIMMODE {
  CHARGEBACK = "Chargeback",
  NETRATE = "NetRate"
}

export enum CLAIMMODEID {
  CHARGEBACK = 2,
  NETRATE = 1
}

export enum DOCUMENTTYPE {
  CLAIM_FORM = 'CLAIM_FORM',
  INVOICE = 'INVOICE',
  POD = 'POD',
  HOSPITAL_ORDER = 'HOSPITAL_ORDER',
  OTHER = 'OTHER'
}

export enum orderType {
  UPLOAD = "UPLOAD",
  MANUAL = "MANUAL",
}

export enum CLAIMUPDATETYPE {
  QTY = "QTY",
  RATE = "RATE",
  BATCH = "BATCH",
}

export enum ConfigModule {
  Chargeback = "Chargeback",
  NetRate = "NetRate",
}