export const customerTableData = [
  {
    name: "Dr. Sudhakar Joshi",
    code: "2536",
    location: "Pune",
    category: "Doctors",
    subCategory: "",
    status: "ACTIVE",
    mobile: "9080807070",
    email: "Sudhakarjoshi123@gmail.com",
    maxOrderValue: "₹ 1,00,000",
    action: "unblock",
    isApproval: true,
  },
  {
    name: "Jahangir",
    code: "3594",
    location: "Pune",
    category: "Hospitals",
    subCategory: "Private | Individual",
    status: "PENDING",
    mobile: "9993365310",
    email: "jahangir123@gmail.com",
    maxOrderValue: "₹ 2,00,000",
    action: "waiting",
    isApproval: false,
  },
  {
    name: "Columbia Asia",
    code: "6378",
    location: "Pune",
    category: "Hospitals",
    subCategory: "Govt",
    status: "PENDING",
    mobile: "9000000222",
    email: "columbiaasia123@gmail.com",
    maxOrderValue: "₹ 2,50,000",
    action: "block",
    isApproval: false,
  },
  {
    name: "Tata memorial",
    code: "9136",
    location: "Pune",
    category: "Pharmacy",
    subCategory: "Only Retail",
    status: "ACTIVE",
    mobile: "9113365310",
    email: "tatamemorialTMH@gmail.com",
    maxOrderValue: "₹ 5,00,000",
    action: "unblock",
    isApproval: true,
  },
  {
    name: "Agarwal meternity...",
    code: "1564",
    location: "Pune",
    category: "Hospitals",
    subCategory: "Private | Individual",
    status: "LOCKED",
    mobile: "9759499985",
    email: "Agarwalmaternity563@gmail.com",
    maxOrderValue: "₹ 6,00,000",
    action: "waiting",
    isApproval: false,
  },
  {
    name: "Sai laxmi hospital",
    code: "6378",
    location: "Pune",
    category: "Hospitals",
    subCategory: "Govt",
    status: "PENDING",
    mobile: "8668775514",
    email: "Sailaxmi123abcd@gmail.com",
    maxOrderValue: "₹ 10,00,000",
    action: "waiting",
    isApproval: false,
  },
  {
    name: "Rubby hall",
    code: "9136",
    location: "Pune",
    category: "Pharmacy",
    subCategory: "Retail Cum Wholesale",
    status: "PENDING",
    mobile: "8160551581",
    email: "Rubbyhallclinic@gmail.com",
    maxOrderValue: "₹ 1,00,000",
    action: "waiting",
    isApproval: false,
  },
];



export const customerDetailsData = {
  basic: {
    code: "2536",
    mobile: "9993365310",
    email: "Sudhakarjoshi123@gmail.com",
  },
  address: {
    fullAddress: "Mohalla darwar, E kalan, Ho, No00, near Muradabadi gate",
    pincode: "244221",
    city: "Pune",
    state: "Maharashtra",
    utilityBillFile: "electricitybillfilename.pdf",
  },
  licenses: [
    {
      label: "Registration Number",
      number: "CLNC12345678",
      expiry: "25-10-2035",
      file: "filenamecertificate.pdf",
    },
    {
      label: "MCI Registration",
      number: "PRACT12345678",
      expiry: "25-10-2035",
      file: "filenamecertificate.pdf",
    },
  ],
  other: {
    pan: "CGOPP3203KJL",
    gst: "GST123203KJ",
  },
  image: {
    filename: "Camerawhatsappfrontimage.jpeg",
  },
};

export const divisionData = [
  { name: "IN CNS", code: "1001" },
  { name: "Selecta", code: "1023" },
  { name: "Oncology", code: "1008" },
  { name: "CVD", code: "1017" },
  { name: "GI", code: "1020" },
  { name: "DERMA", code: "1044" },
  { name: "BONESTA", code: "1036" },
  { name: "Nobelis", code: "1017" },
  { name: "SunPharma Exports", code: "1020" },
  { name: "Victrix SUN", code: "1044" },
]


export const fieldData = [
  { name: "Abhishek Suryawanshi", code: "SUN12345", designation: "Customer executive" },
  { name: "Akshay Pawar", code: "SUN12346", designation: "NSM" },
  { name: "Sachin Patil", code: "SUN12347", designation: "Filed officer" },
  { name: "Rushikesh Mahajan", code: "SUN12348", designation: "ZSM" },
  { name: "Akshay Amanakar", code: "SUN12349", designation: "ASM" },
  { name: "Omkar Ankam", code: "SUN12350", designation: "Filed officer" },
  { name: "Vrushal Shinde", code: "SUN12351", designation: "Customer executive" },
  { name: "Vrushal Shinde", code: "SUN12351", designation: "Customer executive" }
];

export const distributorData = [
  {
    name: "ABC Pharma Distributors",
    code: "D1234",
    location: "Pune",
    contactPerson: "Ramesh Patil",
    mobile: "9876543210",
    email: "abcpharma@gmail.com",
    gst: "GST12345678",
    status: "ACTIVE", 
    isLinked: true,
    supplyType: "Net Rate(DM)"
  },
  {
    name: "Medico Suppliers",
    code: "D5678",
    location: "Mumbai",
    contactPerson: "Suresh Shah",
    mobile: "9988776655",
    email: "medicosuppliers@gmail.com",
    gst: "GST87654321",
    status: "PENDING",
    isLinked: false,
    supplyType: "ChargeBack(CM)"
  },
  {
    name: "Global Health Distributors",
    code: "D4321",
    location: "Nagpur",
    contactPerson: "Anjali Deshmukh",
    mobile: "9123456789",
    email: "globalhealth@gmail.com",
    gst: "GST11223344",
    status: "BLOCKED",
    isLinked: false,
    supplyType: "ChargeBack(CM)"
  },
];


export const customerLinkageData = [
  {
    name: "Columbia Asia",
    code: "1563",
    category: "Doctors",
    linkedPharmacy: "Sadanand Pharmacy",
    morePharmacies: 3,
    showIcon: true,
  },
  {
    name: "Dube clinic",
    code: "2596",
    category: "Pharmacy/Chemist/Medical store",
    linkedPharmacy: "Dhale Pharmacy",
    morePharmacies: 0,
    showIcon: false,
  },
  {
    name: "Jahangir hospital",
    code: "3645",
    category: "Doctors",
    linkedPharmacy: "Satyamurti Chemsits Pharmacy",
    morePharmacies: 1,
    showIcon: true,
  },
  {
    name: "Ruby hall clinic",
    code: "9832",
    category: "Hospitals",
    linkedPharmacy: "Sadanand Pharmacy",
    morePharmacies: 0,
    showIcon: false,
  },
  {
    name: "Sai shree memo",
    code: "8236",
    category: "Pharmacy/Chemist/Medical store",
    linkedPharmacy: "Dhale Pharmacy",
    morePharmacies: 3,
    showIcon: false,
  },
  {
    name: "Agarwal Maternity",
    code: "4316",
    category: "Doctors",
    linkedPharmacy: "Satyamurti Pharmacy",
    morePharmacies: 1,
    showIcon: true,
  },
];




export const preferredDistributors = [
    { name: "SPLL" },
    { name: "SPIL" },
];

export const allDistributors = [
    { name: "ABC Pharma" },
    { name: "XYZ Distributors" },
];


export const distributorSuggestions = [
    {
        name: "Maha Distributor",
        code: "106739",
        city: "Pune",
        stockistType: "One City"
    },
    {
        name: "Global Meds",
        code: "204580",
        stockistType: "One City"
     },
     {
         name: "Global Meds",
         code: "204580",
         city: "Mumbai",
         stockistType: "CFA Stockist"
     },
     {
         name: "Mahakal Stores",
         code: "304580",
         city: "Pimpri",
         stockistType: "Normal Stockist"
     },
     {
         name: "Maha Stores",
         code: "404580",
         city: "Jaipur",
         stockistType: "Normal Stockist"
     },
];

export const divisionsData = [
  { code: "1023", name: "Zesteva" },
  { code: "1046", name: "BMVICTRIX SUN" },
  { code: "1020", name: "Sun Exports USA" },
  { code: "1044", name: "VICTRIX SUN" },
  { code: "1022", name: "Sun USA" },
  { code: "1045", name: "VICTRIX" },
  { code: "1021", name: "Sun Exports" },
  { code: "1047", name: "VICTRIXSUN" },
];

export const customHierarchyData = [
        {
            id: 1,
            name: "Tata Memorial MUM",
            summary: "Linked Pharmacies & Doctors",
            hospitalCode: "1562",
            tableList: "Helloo Doctors",
            pharmacies: [
                { name: "Appollo Pharmacy", code: "3645", city: "Pune" },
                { name: "Kaja Pharmacy", code: "6745", city: "Pune" },
            ],
            doctors: [
                { name: "Dr. Sneha Roy", code: "7655", city: "Pune" },
            ]
        },
        {
            id: 2,
            name: "Tata Memorial HYD",
            summary: "Linked Pharmacies",
            hospitalCode: "1563",
            tableList: "Helloo Pharma",
            pharmacies: [
                { name: "Kaveri Pharmacy", code: "3045", city: "Pune" },
            ],
            doctors: []
        },
        {
            id: 3,
            name: "Tata Memorial JAM",
            summary: "Linked Hospitals & Doctors",
            hospitalCode: "1564",
            tableList: "Helloo Clinic",
            pharmacies: [
                { name: "Appollo Pharmacy", code: "3645", city: "Pune" },
                { name: "kiruba Pharmacy", code: "8976", city: "delhi" },
            ],
            doctors: [
                { name: "Dr. Sneha Roy", code: "7655", city: "Pune" },
            ]
        },
    ];


   export const sidePanelDetailsTab = {
  details: {
    sdsCode: "2436",
    sapCode: "233567",
    mobileNumber: 9993365310,
    emailAddress: "Sudhakar123@gmail.com",
  },
  addressDetails: {
    address:
      "Mohalla Darwar, E.Khalan, Ho, No00, Near Marudabadi gate.",
    pincode: "411233",
    city: "Pune",
    state: "Maharashtra",
  },
  imageDetails: {
    fileName: "Hospital.jpg",
    downloadUrl: "/downloads/Hospital.jpg",
  },
  licenseDetails: {
    registrationNumber: "4674657jhsgfd",
    expiryDate: "26/12/2026",
    downloadUrl: "/downloads/license.pdf",
  },
  securityDetails: {
    gstNumber: "CLNA763GT",
    gstDownloadUrl: "/downloads/gst.pdf",
    panNumber: "ETKHI15634Y",
    panDownloadUrl: "/downloads/pan.pdf",
  },
  customerGroup: "9-Doc Supply",
};

  export const divisions = [
  { name: "Selecta", code: "2348" },
  { name: "Oncology", code: "4582" },
  { name: "Sunpharma", code: "6721" },
  { name: "Victrix Sun", code: "3894" },
  { name: "Sun Exports USA", code: "9157" },
];
