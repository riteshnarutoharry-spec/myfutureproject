import { CustomerType } from "@app/lib/services/api/customer/apiTypes";
import * as Yup from "yup";


const securityDetailsYupSchema = Yup.object({
  mobile: Yup.string()
    .max(30, "Mobile number cannot exceed 30 characters")
    .required("Mobile number is required")
    .matches(/^[6-9]\d{9}$/, "Enter valid mobile number"),
  email: Yup.string()
    .max(241, "Email cannot exceed 241 characters")
    .email("Invalid email")
    .required("Email is required"),
  panNumber: Yup.string()
    .max(40, "PAN number cannot exceed 40 characters")
    .notRequired()
    .test("conditional-pan", function (value) {
      const root = this?.from?.[this.from.length - 1]?.value ?? {};

      const {
        isPanUpload,
        hideExtraSecurityDetails,
        licenceGstPan
      } = root;

      // Security hidden + PAN toggle OFF → ignore
      if (hideExtraSecurityDetails && !isPanUpload) {
        return true;
      }

      // PAN toggle OFF → ignore
      if (!isPanUpload) {
        return true;
      }

      // If licenceGstPan is false → do NOT validate PAN regex
      if (licenceGstPan === false) {
        return true;
      }

      // PAN toggle ON → REQUIRED
      if (!value || !value.trim()) {
        return this.createError({ message: "PAN number is required" });
      }

      // PAN format validation
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/i;
      if (!panRegex.test(value)) {
        return this.createError({ message: "Invalid PAN number" });
      }

      return true;
    }),


  gstNumber: Yup.string()
    .max(15, "GST Number cannot exceed 15 characters")
    .nullable()
    .test("gst-format", "Invalid GST Number", function (value) {
      if (value?.toLowerCase() !== "unregistered") {
        const { panNumber } = this.parent;

        // Access root values (entire form)
        const root = this?.from?.[this.from.length - 1]?.value;
        const gstCode = root?.generalDetails?.gstCode;

        // Allow empty
        if (!value) return true;

        // Must be 15 characters
        if (value.length !== 15)
          return this.createError({ message: "GST Number must be 15 characters" });

        // Extract & validate state code
        const stateCode = parseInt(value.substring(0, 2), 10);
        if (isNaN(stateCode) || stateCode < 1 || stateCode > 37)
          return this.createError({ message: "GST Number has invalid state code" });

        // Match GST state code with selected stateId from generalDetails
        if (gstCode && Number(gstCode) !== stateCode) {
          return this.createError({
            message: "GST Number state code does not match selected State",
          });
        }

        // Validate PAN portion
        const panFromGstin = value.substring(2, 12).toUpperCase();
        if (!panNumber || panFromGstin !== panNumber.toUpperCase())
          return this.createError({ message: "GST Number does not match PAN" });

        return true;
      } else {
        return true;
      }
    })


})

const generalDetailsYupSchema = Yup.object({
  name: Yup.string()
    .max(40, function (this: Yup.TestContext) {
      const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
      return typeId === 1
        ? "Pharmacy name cannot exceed 40 characters"
        : typeId === 2
          ? "Hospital name cannot exceed 40 characters"
          : "Doctor name cannot exceed 40 characters";
    })
    .test("conditional-required", "Name is required", function (value) {
      const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
      if (!value?.trim()) {
        return this.createError({
          message:
            typeId === 1
              ? "Pharmacy name is required"
              : typeId === 2
                ? "Hospital name is required"
                : "Doctor name is required",
        });
      }
      return true;
    }),
  shortName: Yup.string().test(
    "short-name-max",
    function (value) {
      const typeId =
        Number(this?.from?.[this.from.length - 1]?.value?.typeId) || 0;

      if (!value) return true;

      if (typeId === 1) {
        return value.length <= 30
          ? true
          : this.createError({
            message: "Short name cannot exceed 30 characters",
          });
      }

      return value.length <= 25
        ? true
        : this.createError({
          message: "Short name cannot exceed 25 characters",
        });
    }
  ),

  //For Pharmacy ---------
  ownerName: Yup.string(),
  // ---------

  //For Doctor
  specialist: Yup.string()
    .max(40, "Speciality cannot exceed 40 characters")
    .test("conditional-required", "Speciality is required", function (value) {
      const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
      if (typeId === 3 && !value?.trim()) {
        return this.createError({
          message: "Speciality is required",
        });
      }
      return true;
    }),
  clinicName: Yup.string()
    .max(40, "Clinic name cannot exceed 40 characters")
    .test("conditional-required", "Clinic name is required", function (value) {
      const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
      if (typeId === 3 && !value?.trim()) {
        return this.createError({
          message: "Clinic name is required",
        });
      }
      return true;
    }),
  // ---------
  address1: Yup.string()
    .max(40, "Address 1 cannot exceed 40 characters")
    .required("Address 1 is required"),
  address2: Yup.string()
    .max(40, "Address 2 cannot exceed 40 characters").optional(),
  address3: Yup.string()
    .max(40, "Address 3 cannot exceed 60 characters").optional(),
  address4: Yup.string().max(40, "Address 4 cannot exceed 40 characters"),
  pincode: Yup.number()
    .typeError("Pincode must be a number")
    .required("Pincode is required")
    .integer("Pincode must be a number")
    .test(
      "indian-pincode",
      "Enter a valid 6 digit pincode",
      function (value) {
        const original = this.originalValue;
        // If non-numeric characters
        if (!/^\d+$/.test(String(original))) {
          return false;
        }
        // Must be exactly 6 digits AND not start with 0
        return /^[1-9][0-9]{5}$/.test(String(original));
      }
    ),
  area: Yup.string().optional(),
  stateName: Yup.string().optional(),
  cityName: Yup.string().optional(),
  cityId: Yup.number()
    .typeError("City is required")
    .nullable()
    .required("City is required"),
  stateId: Yup.number()
    // .transform((value, originalValue) => (originalValue === "" ? undefined : Number(originalValue)))
    .typeError("State is required")
    .nullable()
    .required("State is required"),
  areaId: Yup.number()
    // .transform((value, originalValue) => (originalValue === "" ? undefined : Number(originalValue)))
    .typeError("Area is required")
    .nullable()
    .required("Area is required"),
  gstCode: Yup.string().optional().nullable(),
})

export const defaultValues = {
  typeId: 0 as unknown as number,
  categoryId: 0 as unknown as number,
  subCategoryId: 0 as unknown as number,
  isMobileVerified: false as unknown as boolean,
  isPanVerified: false as unknown as boolean,
  isEmailVerified: false as unknown as boolean,

  licenceDetails: {
    licence: [
      {
        licenceTypeId: null as unknown as number,
        licenceNo: "" as unknown as string,
        licenceValidUpto: null as unknown as Date,
        isFileUploaded: false as unknown as boolean,
      },
    ],
    registrationDate: null as unknown as Date,
  },
  customerDocs: [
    {
      s3Path: "" as unknown as string,
      docTypeId: null as unknown as number,
      fileName: "" as unknown as string,
      customerId: null as unknown as number,
      id: null as unknown as number,
    },
  ],
  customerDocIds: [],
  isBuyer: true as boolean,
  customerGroupId: null as unknown as number,
  generalDetails: {
    name: "" as unknown as string,
    shortName: "" as unknown as string,
    address1: "" as unknown as string,
    address2: "" as unknown as string,
    address3: "" as unknown as string,
    address4: "" as unknown as string,
    pincode: "" as unknown as number,
    area: "" as unknown as string,
    cityId: null as unknown as number,
    stateId: null as unknown as number,
    ownerName: "" as unknown as string,
    clinicName: "" as unknown as string,
    specialist: "" as unknown as string,
  },
  stationCode: "" as unknown as string,
  stationName: "" as unknown as string,
  securityDetails: {
    mobile: "" as unknown as string,
    email: "" as unknown as string,
    panNumber: "" as unknown as string,
    gstNumber: "" as unknown as string,
  },
  mapping: {
    // markAsBuyingEntity: false,
    groupCorporateHospital: false,
    pharmacyIds: [] as { pharmacyId: ""; pharmacyName: "" }[],
    groupHospitalIds: [] as {
      hospitalId: "";
      hospitalName: "";
      pharmacies: { pharmacyId: ""; pharmacyName: "" }[];
    }[],
    doctorIds: [] as { doctorId: ""; doctorName: "" }[],
    hospitalIds: [] as { hospitalId: ""; hospitalName: "" }[],
    addPharmacy: [] as { pharmacyName: "" }[],
    entityType: "hospital",
    customerGroup: "",
    addGroupHospital: "",
    addNewPharmacy: "",
    retailer: "",
    hasPharmacy: false,
  },
  suggestedDistributors: [
    {
      distributorCode: "" as unknown as string,
      distributorName: "" as unknown as string,
      city: "" as unknown as string,
      customerId: null as unknown as number,
    },
  ],
  isExisting: false,
};
const MappingItemSchema = Yup.object({
  id: Yup.number(),
  isNew: Yup.boolean(),
});
export const validationSchema = Yup.object({
  typeId: Yup.number().typeError("Type must be a number").required("Type is required"),
  categoryId: Yup.number().typeError("Category must be a number").required("Category is required"),
  subCategoryId: Yup.number()
    .typeError("Subcategory must be a number")
    .required("Subcategory is required"),
  isMobileVerified: Yup.boolean()
    .test("is-mobile-verified", "Please verify your mobile before submitting", function (value) {
      const mobile = this.parent.securityDetails?.mobile;
      if (!mobile) return true; // skip validation if mobile not entered
      return value === true;
    })
    .default(false),
  isPanVerified: Yup.boolean()
    .test("is-pan-verified", "Please verify your pan number before submitting", function (value) {
      const panNumber = this.parent.securityDetails?.panNumber;
      if (!panNumber) return true; // skip validation if panNumber not entered
      return value === true;
    })
    .default(false),
  isEmailVerified: Yup.boolean()
    .test("is-email-verified", "Please verify your email before submitting", function (value) {
      const email = this.parent.securityDetails?.email;
      if (!email) return true; // skip validation if email not entered
      return value === true;
    })
    .default(false),
  customerId: Yup.number().nullable(),
  stgCustomerId: Yup.number().nullable(),
  licenceDetails: Yup.object({
    licence: Yup.array()
      .of(
        Yup.object({
          licenceTypeId: Yup.number().test(
            "conditional-required",
            "Licence Type is required",
            function (value) {
              const isExisting = this?.from?.[this.from.length - 1]?.value?.isExisting;

              if (isExisting) return true;

              return value !== undefined && value !== null
                ? true
                : this.createError({ message: "Licence Type is required" });
            }
          ),

          licenceNo: Yup.string()
            .test("conditional-required", "Licence Number is required", function (value) {
              const isExisting = this?.from?.[this.from.length - 1]?.value?.isExisting;
              const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;

              if (isExisting) return true;

              return value && value.trim() !== ""
                ? true
                : this.createError({
                  message: "Licence/Registration/NIN Number is required",
                  // message: typeId === 2 ? 'Registration Number is required' :
                  //     'Licence Number is required'
                });
            })
            .test("max-length", "Exceeds maximum length", function (value) {
              const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
              const maxLength = typeId === 2 ? 20 : 50; // 20 for Hospital (Registration), 50 for others (Licence)

              if (!value) return true;

              if (value.length > maxLength) {
                return this.createError({
                  message:
                    typeId === 2
                      ? "Registration Number cannot exceed 20 characters"
                      : "Licence Number cannot exceed 50 characters",
                });
              }
              return true;
            }),

          licenceValidUpto: Yup.date()
            .nullable()
            .test("conditional-required", "Date is required", function (value) {
              const isExisting = this?.from?.[this.from.length - 1]?.value?.isExisting;
              const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
              if (value && value < new Date() && typeId != 2 && typeId != 0) {
                return this.createError({ message: "Date is already Expired" });
              }
              if (isExisting) return true;

              return value != null ? true : this.createError({ message: "Date is required" });
            }),

          isFileUploaded: Yup.boolean().test(
            "conditional-required",
            "Upload document",
            function (value) {
              const isExisting = this?.from?.[this.from.length - 1]?.value?.isExisting;

              if (isExisting) return true;

              return value === true ? true : this.createError({ message: "Upload document" });
            }
          ),

          licenceDocTypeId: Yup.number().nullable(),
          hospitalCode: Yup.string().test(
            "conditional-required",
            "Hospital Code is required",
            function (value) {
              const typeId = Number(this?.from?.[this.from.length - 1]?.value?.typeId) || 0;
              const categoryId = Number(this?.from?.[this.from.length - 1]?.value?.categoryId) || 0;

              // ✅ Required ONLY when typeId === 2 AND categoryId === 5
              if (!(typeId === 2 && categoryId === 5)) {
                return true; // skip validation
              }

              // Now enforce required
              return value && value.trim() !== ""
                ? true
                : this.createError({ message: "Hospital Code is required" });
            }
          )
        })
      )
      .required("Licence details are required"),

    registrationDate: Yup.date()
      .nullable()
      .test("conditional-required", "Registration Date is required", function (value) {
        const { isExisting, typeId } = this?.from?.[this.from.length - 1]?.value || {};

        // Required only when isExisting is false AND typeId is 2
        if (!isExisting && typeId == 2) {
          if (!value) {
            return this.createError({
              message: "Registration Date is required",
            });
          }
        }
        return true;
      }),
  }),
  customerDocIds: Yup.array(),
  customerDocs: Yup.array(),

  existingDocs: Yup.array(),

  isBuyer: Yup.boolean().typeError("isBuyer must be true or false"),

  customerGroupId: Yup.number().nullable().typeError("Customer Group ID must be a number"),

  generalDetails: generalDetailsYupSchema,

  securityDetails: securityDetailsYupSchema,
  stationCode: Yup.string()
    .required("Station code is required")
    .test(
      "conditional-required",
      "Station code is required",
      function (value) {
        if (!value) {
          return this.createError({
            message: "Station code is required",
          });
        }
        return true;
      }
    ),
  stationName: Yup.string(),
  mapping: Yup.object({
    // markAsBuyingEntity: Yup.boolean(),
    groupCorporateHospital: Yup.boolean(),
    pharmacyIds: Yup.array().of(
      Yup.object().shape({
        pharmacyId: Yup.string(),
        pharmacyName: Yup.string(),
        isNew: Yup.boolean(),
        isProcessed: Yup.boolean().optional(),
      })
    ),
    hospitalIds: Yup.array().of(
      Yup.object().shape({
        hospitalId: Yup.string(),
        hospitalName: Yup.string(),
        isNew: Yup.boolean(),
        isProcessed: Yup.boolean().optional(),
        pharmacies: Yup.array()
          .of(
            Yup.object({
              pharmacyId: Yup.string().nullable(),
              pharmacyName: Yup.string().nullable(),
              isNew: Yup.boolean(),
            })
          )
      })
    ).test(
      "hospital-required",
      "Child Hospital Mapping Mandatory",
      function (value) {
        const root = this?.from?.[this.from.length - 1]?.value || {};
        const { typeId, subCategoryId, categoryId } = root;
        if (typeId == 2 && subCategoryId == 3 && categoryId == 4) {
          return Array.isArray(value) && value.length > 0;
        }
        return true;
      }
    ),
    retailer: Yup.string(),
    groupHospitalIds: Yup.array().of(
      Yup.object({
        hospitalId: Yup.string().nullable(),
        hospitalName: Yup.string(),
        isNew: Yup.boolean(),
        isProcessed: Yup.boolean(),
        pharmacies: Yup.array()
          .of(
            Yup.object({
              pharmacyId: Yup.string().nullable(),
              pharmacyName: Yup.string().nullable(),
              isNew: Yup.boolean(),
              isProcessed: Yup.boolean().optional(),
            })
          )
      })
    ),
    addPharmacy: Yup.array()
      .of(
        Yup.object({
          pharmacyName: Yup.string().required(),
        })
      )
      .default([]),

    doctorIds: Yup.array()
      .of(
        Yup.object().shape({
          doctorId: Yup.string(),
          doctorName: Yup.string(),
          isNew: Yup.boolean(),
          isProcessed: Yup.boolean().optional(),
        })
      )
      .default([]),
    entityType: Yup.string(),
    customerGroup: Yup.string(),
    addNewPharmacy: Yup.string(),
    addGroupHospital: Yup.string(),
    hasPharmacy: Yup.boolean(),
  }),

  suggestedDistributors: Yup.array()
    .of(
      Yup.object({
        distributorCode: Yup.string().nullable(),
        distributorName: Yup.string().nullable(),
        city: Yup.string().nullable(),
        customerId: Yup.number().nullable(),
      })
    )
    .default([
      {
        distributorCode: "",
        distributorName: "",
        city: "",
        customerId: null,
      },
    ]),
  // isAddressProofUploaded: Yup.boolean().default(false).oneOf([true], "Upload document"),
  isAddressProofUploaded: Yup.boolean().test(
    "conditional-required",
    "Upload document",
    function (value) {
      const typeId = Number(this?.from?.[this?.from?.length - 1]?.value?.typeId) || 0;
      if (typeId === 3 && !value) {
        return this.createError({
          message: "Upload document",
        });
      }

      return true;
    }
  ),
  isImageUpload: Yup.boolean().default(false).oneOf([true], "Upload document"),
  isPanUpload: Yup.boolean().test("conditional-required", "Upload document", function (value) {
    const hideExtraSecurityDetails =
      this?.from?.[this.from.length - 1]?.value?.hideExtraSecurityDetails;
    const licenceGstPan = this?.from?.[this.from.length - 1]?.value?.licenceGstPan;
    if (hideExtraSecurityDetails) {
      if (!licenceGstPan) return true;
    }

    return value === true ? true : this.createError({ message: "Upload document" });
  }),
  isGstUpload: Yup.boolean()
    .nullable()
    .notRequired()
    .default(false),
  isExisting: Yup.boolean().default(false),
  hideExtraSecurityDetails: Yup.boolean().default(false),
  licenceGstPan: Yup.boolean().default(false),
  formId: Yup.number().optional().default(1),
});

export const registrationPayload = (data: any) => {
  return {
    typeId: Number(data.typeId) ?? null,
    categoryId: Number(data.categoryId) ?? null,
    subCategoryId: Number(data.subCategoryId) ?? null,
    isMobileVerified: data.isMobileVerified ?? false,
    isEmailVerified: data.isEmailVerified ?? false,
    isPanVerified: data.isPanVerified ?? false,
    isExisting: data.isExisting ?? false,
    customerId: data?.customerId ?? null,
    stgCustomerId: data?.stgCustomerId ?? null,
    formId: data?.formId ?? null,
    licenceDetails: data.licenceDetails
      ? {
        registrationDate: data.licenceDetails.registrationDate
          ? new Date(
            new Date(data.licenceDetails.registrationDate).getTime() -
            new Date().getTimezoneOffset() * 60000
          ).toISOString()
          : null,

        licence: data.licenceDetails.licence.map((lic: any) => ({
          licenceTypeId: lic.licenceTypeId ?? null,
          docTypeId: lic?.docTypeId ?? lic?.licenceDocTypeId ?? null,
          licenceNo: lic.licenceNo ?? null,
          licenceTypeCode: lic.licenceTypeCode ?? null,
          licenceTypeName: lic.licenceTypeName ?? null,
          licenceValidUpto: lic.licenceValidUpto
            ? new Date(
              new Date(lic.licenceValidUpto).getTime() - new Date().getTimezoneOffset() * 60000
            ).toISOString()
            : null,
          hospitalCode: lic.hospitalCode ?? null,
        })),
      }
      : null,
    customerDocs: Array.isArray(data.customerDocs)
      ? data.customerDocs.map((doc: any) => ({
        s3Path: doc.s3Path ?? "",
        docTypeId: doc.docTypeId ?? null,
        fileName: doc.fileName ?? "",
        customerId: doc.customerId ?? null,
        id: doc.id ?? null,
      }))
      : [],
    ...(Array.isArray(data.customerDocIds) && data.customerDocIds.length > 0
      ? { customerDocIds: data.customerDocIds.map((id: any) => id ?? null) }
      : {}),
    isBuyer: data.isBuyer ?? false,
    customerGroupId: data.customerGroupId ?? null,
    stationCode: data?.stationCode ?? null,
    generalDetails: {
      name: data.generalDetails?.name ?? null,
      shortName: data.generalDetails?.shortName ?? null,
      address1: data.generalDetails?.address1 ?? null,
      address2: data.generalDetails?.address2 ?? null,
      address3: data.generalDetails?.address3 ?? null,
      address4: data.generalDetails?.address4 ?? null,
      pincode: Number(data.generalDetails?.pincode) ?? null,
      area: data.generalDetails?.area ?? null,
      areaId: data.generalDetails?.areaId ?? null,
      cityId: data.generalDetails?.cityId ?? null,
      stateId: data.generalDetails?.stateId ?? null,
      ownerName: data.generalDetails?.ownerName ?? null,
      clinicName: data.generalDetails?.clinicName ?? null,
      specialist: data.generalDetails?.specialist ?? null,
      stateName: data.generalDetails?.stateName ?? null,
      cityName: data.generalDetails?.cityName ?? null,
    },
    securityDetails: {
      mobile: data.securityDetails?.mobile ?? null,
      email: data.securityDetails?.email ?? null,
      panNumber: data.securityDetails?.panNumber ?? null,
      gstNumber: data.securityDetails?.gstNumber ?? null,
    },
    mapping: {
      hospitals:
        data.mapping?.hospitalIds?.map((h: any) =>
          h.hospitalId ? {
            id: Number(h.hospitalId),
            isNew: h.isNew,
            customerName: h?.customerName ?? h?.hospitalName,
            cityName: h?.cityName,
            customerCode: h?.customerCode,
            isProcessed: h?.isProcessed == false ? h?.isProcessed : true,
            statusName: h?.statusName,
            allMandatoryDocsUploaded: h?.isUploadedDocument,
            pharmacy: h?.pharmacies?.length ? h.pharmacies?.map((ps: any) => ps?.pharmacyId ? {
              id: Number(ps.pharmacyId),
              isNew: ps.isNew,
              customerName: ps?.customerName ?? ps?.pharmacyName,
              cityName: ps?.cityName,
              customerCode: ps?.customerCode,
              statusName: ps?.statusName,
              isProcessed: ps?.isProcessed == false ? ps?.isProcessed : true,
              allMandatoryDocsUploaded: ps?.isUploadedDocument,
            } : null) : null
          } : null
        ) ?? [],

      doctors:
        data.mapping?.doctorIds?.map((d: any) =>
          d.doctorId ? {
            id: Number(d.doctorId),
            isNew: d.isNew,
            customerName: d?.customerName ?? d?.doctorName,
            cityName: d?.cityName,
            customerCode: d?.customerCode,
            statusName: d?.statusName,
            isProcessed: d?.isProcessed == false ? d?.isProcessed : true,
            allMandatoryDocsUploaded: d?.isUploadedDocument,
          } : null
        ) ?? [],

      pharmacy:
        data.mapping?.pharmacyIds?.map((p: any) =>
          p.pharmacyId ? {
            id: Number(p.pharmacyId),
            isNew: p.isNew,
            customerName: p?.customerName ?? p?.pharmacyName,
            cityName: p?.cityName,
            customerCode: p?.customerCode,
            statusName: p?.statusName,
            isProcessed: p?.isProcessed == false ? p?.isProcessed : true,
            allMandatoryDocsUploaded: p?.isUploadedDocument,
          } : null
        ) ?? [],

      groupHospitals:
        data.mapping?.groupHospitalIds?.map((p: any) =>
          p.hospitalId ? {
            id: Number(p.hospitalId),
            isNew: p.isNew,
            customerName: p?.customerName ?? p?.hospitalName,
            cityName: p?.cityName,
            customerCode: p?.customerCode,
            statusName: p?.statusName,
            isProcessed: p?.isProcessed == false ? p?.isProcessed : true,
            allMandatoryDocsUploaded: p?.isUploadedDocument,
          } : null
        ) ?? [],
      // markAsBuyingEntity: data.mapping?.markAsBuyingEntity ?? false,
    },
    suggestedDistributors: Array.isArray(data.suggestedDistributors)
      ? data.suggestedDistributors.map((d: any) => ({
        distributorCode: d.distributorCode?.trim() ?? "",
        distributorName: d.distributorName?.trim() ?? "",
        city: d.city?.trim() ?? "",
        customerId: d.customerId ?? null, // number can remain null if optional
      }))
      : [],
  };
};

export const fixCustomerData = (data: any) => {
  const fixed = { ...data };
  // ✅ Fix licenceValidUpto
  if (fixed.licenceDetails?.licence?.length > 0) {
    fixed.licenceDetails.licence = fixed.licenceDetails.licence.map((lic: any) => {
      if ("isFileUploaded" in lic) {
        delete lic.isFileUploaded;
      }

      if (!lic.licenceValidUpto) {
        // Default to 1 year from registration date
        const baseDate = fixed.licenceDetails.registrationDate
          ? new Date(fixed.licenceDetails.registrationDate)
          : null;
        baseDate?.setFullYear(baseDate.getFullYear() + 1);
        return { ...lic, licenceValidUpto: baseDate?.toISOString().split("T")[0] };
      }
      return lic;
    });
  }

  // Remove empty / blank GST number
  if (!fixed.securityDetails?.gstNumber?.trim()) {
    delete fixed.securityDetails?.gstNumber;
  }

  if ("mapping" in fixed) {
    delete fixed.mapping;
  }

  // Remove unwanted mapping properties
  const allowedMappingKeys = ["customerId"]; // keep only what’s valid
  if (fixed.mapping) {
    fixed.mapping = {}; // drop everything since none are allowed in your case
  }

  return fixed;
};

export const getTypeCategoryCodes = (customerTypes: CustomerType[], typeId: number | undefined, categoryId: number | undefined, subCategoryId: number | undefined) => {
  let typeCode;
  let categoryCode;
  let subCategoryCode;
  if (customerTypes && customerTypes.length > 0) {
    const type = customerTypes.find((t: any) => t.id === Number(typeId));
    typeCode = type?.code;
    if (type && type.customerCategories && type.customerCategories.length > 0) {
      const category = type.customerCategories.find((c) => c.id === Number(categoryId));
      categoryCode = category?.code;
      if (category && category.customerSubcategories && category.customerSubcategories.length > 0) {
        const subCategory = category.customerSubcategories.find((sc) => sc.id === Number(subCategoryId));
        subCategoryCode = subCategory?.code;
      }
    }
  }
  let key = `${typeCode || ""}`;
  if (categoryCode) {
    key += `-${categoryCode}`;
  }
  if (subCategoryCode) {
    key += `-${subCategoryCode}`;
  }
  return { typeCode, categoryCode, subCategoryCode, key };
}