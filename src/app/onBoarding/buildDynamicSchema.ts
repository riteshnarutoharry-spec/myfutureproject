import * as Yup from "yup";

/* ---------------------------------------------------
  1. Attribute Type → Yup Base Schema
--------------------------------------------------- */
const getBaseSchema = (type: string) => {
  switch (type) {
    case "string":
      return Yup.string().nullable();
    case "number":
      return Yup.number()
        .transform((value, originalValue) => (originalValue === "" ? null : value))
        .nullable();
    case "date":
      return Yup.date().nullable();
    case "email":
      return Yup.string();
    case "phone":
      return Yup.string();
    case "file":
      return Yup.boolean();
    case "boolean":
      return Yup.boolean();
    default:
      return Yup.mixed();
  }
};

/* ---------------------------------------------------
  2. Split REQUIRED vs OTHER rules
--------------------------------------------------- */
const splitRules = (rules: any[] = []) => ({
  requiredRule: rules.find((r) => r.ruleType === "required"),
  otherRules: rules.filter((r) => r.ruleType !== "required"),
});

/* ---------------------------------------------------
  3. Apply REQUIRED rule
--------------------------------------------------- */
const applyRequired = (schema: any, field: any) => {
  const requiredRule = field.validationRules?.find((r: any) => r.ruleType === "required");

  const customRule = field.validationRules?.find((r: any) => r.ruleType === "custom");

  if ((field?.attributeType === "file" || field?.attributeType == "boolean") && !customRule) {
    const errorMessage = requiredRule?.errorMessage;
    return schema.test(
      `${field?.attributeKey}-contion`,
      errorMessage || `${field?.attributeName} is Required`,
      function (this: Yup.TestContext, value: any) {
        if (!value) {
          return this.createError({
            message: errorMessage || `${field?.attributeName} is Required`,
          });
        }
        return true;
      }
    );
  }
  return schema.required(requiredRule?.errorMessage || `${field.attributeName} is required`);
};

const applyNestedRequired = (schema: any, prefix: any, field: any, idx: number) => {
  const requiredRule = field?.validationRules?.find((r: any) => r.ruleType === "required");

  return schema.test(
    "required",
    requiredRule?.errorMessage || `${field.attributeName} is required`,
    function (this: Yup.TestContext, value: any) {
      if (!value) {
        return this.createError({
          message: requiredRule?.errorMessage || `${field.attributeName} is required`,
          type: "conditional-required",
          path: `${prefix}[${idx}].${field.attributeKey}`,
        });
      }
      return true;
    }
  );
};
/* ---------------------------------------------------
  4. Apply other rules
--------------------------------------------------- */
const isEmpty = (val: any) => val === undefined || val === null || val === "";

const applyOtherRules = (schema: any, rules: any[] = [], isMandatory: boolean) =>
  rules
    .sort((a, b) => a.ruleOrder - b.ruleOrder)
    .reduce((acc, rule) => {
      try {
        const errorMessage = rule?.errorMessage;
        const ruleValue = rule?.ruleValue || "";
        switch (rule?.ruleType) {
          case "minLength":
            return acc.test(
              "minLength",
              errorMessage || `Minimum ${ruleValue} is required`,
              (value: any) => isEmpty(value) || value.length >= +ruleValue
            );

          case "maxLength":
            return acc.test(
              "maxLength",
              errorMessage || `Maximum ${ruleValue} is required`,
              (value: any) => isEmpty(value) || value.length <= +ruleValue
            );

          case "pattern":
            return acc.test(
              "pattern",
              errorMessage || "Pattern mismatch",
              (value: any) => isEmpty(value) || new RegExp(ruleValue).test(value)
            );

          case "email":
            return acc.test(
              "email",
              errorMessage || "Invalid email",
              (value: any) => isEmpty(value) || Yup.string().email().isValidSync(value)
            );

          case "min":
            return acc.test(
              "min",
              errorMessage || "",
              (value: any) => isEmpty(value) || value >= +ruleValue
            );
          case "gst":
            return acc.test(
              "gst-format",
              errorMessage || "Invalid GST Number",
              function (this: Yup.TestContext, value: any) {
                const { panNumber } = this.parent;
                const root = this?.from?.[this.from.length - 1]?.value;
                const gstCode = root?.generalDetails?.gstCode;
                if (!value) return true;
                if (value === "Unregistered" || value === "unregistered") return true;
                if (value.length !== 15)
                  return this.createError({ message: "GST Number must be 15 characters" });

                const stateCode = parseInt(value.substring(0, 2), 10);
                if (isNaN(stateCode) || stateCode < 1 || stateCode > 37)
                  return this.createError({ message: "GST Number has invalid state code" });

                if (gstCode && Number(gstCode) !== stateCode) {
                  return this.createError({
                    message: "GST Number state code does not match selected State",
                  });
                }

                const panFromGstin = value.substring(2, 12).toUpperCase();
                if (!panNumber || panFromGstin !== panNumber.toUpperCase())
                  return this.createError({ message: "GST Number does not match PAN" });

                return true;
              }
            );
          case "custom":
            return acc.test(
              "conditional-required",
              errorMessage || "This field is required",
              function (this: Yup.TestContext, value: any) {
                if (ruleValue == "mapping") {
                  if (!isMandatory) return true;
                  const { mapping, isBuyer, typeId, subCategoryId, categoryId } = this.parent;

                  const hasLinkageAvailable = Object.values(mapping || {}).some(
                    (value) => Array.isArray(value) && value?.length > 0
                  );
                  const hasLinkageHospitalAvailable =
                    Array.isArray(mapping?.hospitalIds) && mapping?.hospitalIds?.length > 0;
                  const hasLinkagePharmacyAvailable =
                    Array.isArray(mapping?.pharmacyIds) && mapping?.pharmacyIds?.length > 0;
                  if (
                    typeId == 2 &&
                    subCategoryId == 3 &&
                    categoryId == 4 &&
                    !isBuyer &&
                    !(hasLinkagePharmacyAvailable && hasLinkageHospitalAvailable)
                  ) {
                    return this.createError({
                      message: errorMessage || "Child Hospital Mapping Mandatory",
                    });
                  } else if (
                    typeId == 2 &&
                    subCategoryId == 3 &&
                    categoryId == 4 &&
                    !hasLinkageAvailable &&
                    isBuyer
                  ) {
                    return this.createError({
                      message: errorMessage || "Child Hospital Mapping Mandatory",
                    });
                  } else if (!hasLinkageAvailable) {
                    return this.createError({ message: errorMessage || "Mapping is required" });
                  }

                  return true;
                } else if (ruleValue == "mapping-false" || ruleValue == "mapping-true") {
                  if (!isMandatory) return true;
                  const { mapping, isBuyer, typeId, subCategoryId, categoryId } = this.parent;

                  const hasLinkageAvailable = Object.values(mapping || {}).some(
                    (value) => Array.isArray(value) && value?.length > 0
                  );
                  const hasLinkageHospitalAvailable =
                    Array.isArray(mapping?.hospitalIds) && mapping?.hospitalIds?.length > 0;
                  const hasLinkagePharmacyAvailable =
                    Array.isArray(mapping?.pharmacyIds) && mapping?.pharmacyIds?.length > 0;
                  if (
                    typeId == 2 &&
                    subCategoryId == 3 &&
                    categoryId == 4 &&
                    !isBuyer &&
                    !(hasLinkagePharmacyAvailable && hasLinkageHospitalAvailable)
                  ) {
                    return this.createError({
                      message: errorMessage || "Child Hospital Mapping Mandatory",
                    });
                  } else if (
                    typeId == 2 &&
                    subCategoryId == 3 &&
                    categoryId == 4 &&
                    !hasLinkageAvailable
                  ) {
                    return this.createError({
                      message: errorMessage || "Child Hospital Mapping Mandatory",
                    });
                  } else if (
                    !hasLinkagePharmacyAvailable &&
                    ruleValue == "mapping-false" &&
                    !isBuyer
                  ) {
                    return this.createError({ message: errorMessage || "Mapping is required" });
                  } else if (!hasLinkageAvailable && ruleValue == "mapping-true" && isBuyer) {
                    return this.createError({ message: errorMessage || "Mapping is required" });
                  }

                  return true;
                } else if (ruleValue === "no-past-date" || ruleValue === "no-past-current-date") {
                  if (!isMandatory && !value) return true;
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const inputDate = value ? new Date(value) : null;
                  if (inputDate) inputDate.setHours(0, 0, 0, 0);
                  const check =
                    ruleValue === "no-past-date"
                      ? inputDate && inputDate < today
                      : inputDate && inputDate <= today;
                  if (check) {
                    return this.createError({
                      message: errorMessage || "Date cannot be earlier than today",
                    });
                  }
                  return true;
                } else if (
                  ruleValue === "no-future-date" ||
                  ruleValue === "no-future-current-date"
                ) {
                  if (!isMandatory && !value) return true;
                  const today = new Date();
                  today.setHours(ruleValue === "no-future-date" ? 24 : 0, 0, 0, 0);
                  const inputDate = value ? new Date(value) : null;
                  if (inputDate) inputDate.setHours(0, 0, 0, 0);

                  const check =
                    ruleValue === "no-past-date"
                      ? inputDate && inputDate > today
                      : inputDate && inputDate >= today;
                  if (check) {
                    return this.createError({
                      message: errorMessage || "Date cannot be later than today",
                    });
                  }
                  return true;
                } else if (ruleValue === "pan-verify") {
                  if (!isMandatory) return true;
                  const { securityDetails } = this.parent;
                  if (!securityDetails?.panNumber) return true;
                  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
                  if (panRegex.test(securityDetails.panNumber) && !value) {
                    return this.createError({
                      message: errorMessage || "Pan verification is required",
                    });
                  }
                  return true;
                } else {
                  if (value?.toString() === rule?.ruleValue) {
                    return this.createError({ message: errorMessage || "This field is required" });
                  }
                }
                return true;
              }
            );

          default:
            return acc;
        }
      } catch (error) {
        return acc;
      }
    }, schema);

/* ---------------------------------------------------
  5. Apply Extra rules
--------------------------------------------------- */
const applyExtraRules = (schema: any, rules: any[] = [], isMandatory: boolean) =>
  rules
    .sort((a, b) => a.ruleOrder - b.ruleOrder)
    .reduce((acc, rule) => {
      switch (rule.ruleType) {
        case "gst":
          return acc.test(
            "gst-format",
            rule?.errorMessage || "Invalid GST Number",
            function (this: Yup.TestContext, value: any) {
              const { panNumber } = this.parent;
              const root = this?.from?.[this.from.length - 1]?.value;
              const gstCode = root?.generalDetails?.gstCode;

              if (!value) return true;
              if (value === "Unregistered" || value === "unregistered") return true;
              if (value.length !== 15)
                return this.createError({ message: "GST Number must be 15 characters" });

              const stateCode = parseInt(value.substring(0, 2), 10);
              if (isNaN(stateCode) || stateCode < 1 || stateCode > 37)
                return this.createError({ message: "GST Number has invalid state code" });

              if (gstCode && Number(gstCode) !== stateCode) {
                return this.createError({
                  message: "GST Number state code does not match selected State",
                });
              }

              const panFromGstin = value.substring(2, 12).toUpperCase();
              if (!panNumber || panFromGstin !== panNumber.toUpperCase())
                return this.createError({ message: "GST Number does not match PAN" });

              return true;
            }
          );

        default:
          return acc;
      }
    }, schema);

/* ---------------------------------------------------
  6. Build single field schema
--------------------------------------------------- */
const buildFieldSchema = (field: any) => {
  let schema = getBaseSchema(field.attributeType);
  const { otherRules } = splitRules(field.validationRules || []);

  if (field.isMandatory) {
    schema = applyRequired(schema, field);
  }
  schema = applyOtherRules(schema, otherRules, field.isMandatory);
  schema = applyExtraRules(schema, otherRules, field.isMandatory);

  return schema;
};

/* ---------------------------------------------------
  7. Build Yup object from array of fields
--------------------------------------------------- */
const buildObjectFromFields = (fields: any[]) => {
  const shape: Record<string, any> = {};

  fields.forEach((field) => {
    try {
      shape[field.attributeKey] = buildFieldSchema(field);
    } catch (err) {}
  });

  return Yup.object().shape(shape);
};

/* ---------------------------------------------------
  8. Build Rules of fields
--------------------------------------------------- */
const applyRules = (
  prefix: string,
  schema: Yup.AnySchema,
  field: any,
  idx: number,
  isMandatory?: boolean
) => {
  const validationRules = (field?.validationRules || [])?.filter(
    (r: any) => r.ruleType !== "required"
  );
  validationRules?.forEach((rule: any) => {
    const ruleValue = rule?.ruleValue || "";
    const errorMessage = rule?.errorMessage || "";
    switch (rule?.ruleType) {
      case "required":
        schema = schema.test("conditional-required", errorMessage, function (value) {
          if (
            value === undefined ||
            value === null ||
            (typeof value === "string" && !value.trim()) ||
            value === false
          ) {
            return this.createError({
              message: errorMessage,
              type: "conditional-required",
              path: `${prefix}[${idx}].${field.attributeKey}`,
            });
          }
          return true;
        });

        break;

      case "minLength":
        schema = schema.test("min-length", errorMessage, function (value) {
          if (!value || value.length >= Number(ruleValue)) {
            return true;
          } else {
            return this.createError({
              message: errorMessage,
              type: "conditional-required",
              path: `licenceDetails.licence[${idx}].${field.attributeKey}`,
            });
          }
        });
        break;

      case "maxLength":
        schema = schema.test("max-length", errorMessage, function (value) {
          if (!value || value.length <= Number(ruleValue)) {
            return true;
          } else {
            return this.createError({
              message: errorMessage,
              type: "conditional-required",
              path: `licenceDetails.licence[${idx}].${field.attributeKey}`,
            });
          }
        });
        break;

      case "file":
        schema = schema.test("file-required", errorMessage, function (value) {
          if (!value || value === true) {
            return true;
          } else {
            return this.createError({
              message: errorMessage,
              type: "conditional-required",
              path: `licenceDetails.licence[${idx}].${field.attributeKey}`,
            });
          }
        });
        break;
      case "custom":
        schema = schema.test(
          `custom-${ruleValue}`,
          errorMessage || "This field is required",
          function (this: Yup.TestContext, value: any) {
            if (!isMandatory && !value) return true;
            if (ruleValue === "no-past-date" || ruleValue === "no-past-current-date") {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const inputDate = value ? new Date(value) : null;
              if (inputDate) inputDate.setHours(0, 0, 0, 0);
              const check =
                ruleValue === "no-past-date"
                  ? inputDate && inputDate < today
                  : inputDate && inputDate <= today;
              if (check) {
                return this.createError({
                  message: errorMessage || "Date cannot be earlier than today",
                  type: "conditional-required",
                  path: `licenceDetails.licence[${idx}].${field.attributeKey}`,
                });
              }
            }

            if (ruleValue === "no-future-date" || ruleValue === "no-future-current-date") {
              const today = new Date();
              today.setHours(ruleValue === "no-future-date" ? 24 : 0, 0, 0, 0);
              const inputDate = value ? new Date(value) : null;
              if (inputDate) inputDate.setHours(0, 0, 0, 0);

              const check =
                ruleValue === "no-past-date"
                  ? inputDate && inputDate > today
                  : inputDate && inputDate >= today;
              if (check) {
                return this.createError({
                  message: errorMessage || "Date cannot be later than today",
                  type: "conditional-required",
                  path: `licenceDetails.licence[${idx}].${field.attributeKey}`,
                });
              }
            }

            if (
              ruleValue &&
              ![
                "no-past-date",
                "no-past-date",
                "no-future-date",
                "no-future-current-date",
              ].includes(ruleValue) &&
              value?.toString() === ruleValue
            ) {
              return this.createError({
                message: errorMessage || "This field is required",
                type: "conditional-required",
                path: `licenceDetails.licence[${idx}].${field.attributeKey}`,
              });
            }

            return true;
          }
        );
        break;
    }
  });

  return schema;
};

/* ---------------------------------------------------
  9. Build Array Of Object Schema
--------------------------------------------------- */
export const buildArrayOfObjectSchema = (prefix: string, fields: any[], idx: number) => {
  const shape: Record<string, Yup.AnySchema> = {};

  fields.forEach((field) => {
    let schema: any = getBaseSchema(field.attributeType);

    if (field?.isMandatory) {
      schema = applyNestedRequired(schema, prefix, field, idx);
    } else {
      schema = schema.nullable(true).notRequired();
    }

    schema = applyRules(prefix, schema, field, idx, field?.isMandatory);

    shape[field.attributeKey] = schema;
  });

  return Yup.object().shape(shape);
};

/* ---------------------------------------------------
  10. Build Array → Yup Base Schema
--------------------------------------------------- */
export const buildArraySchema = (arrayGroups: any[][], prefix: string) => {
  return Yup.mixed().test("validation", "Invalid data", function (value) {
    if (!value) return true;

    const path = this.path || "";
    const match = path.match(/\[(\d+)\]/);
    const index = match ? Number(match[1]) : 0;

    const fieldsForIndex = arrayGroups[index] || arrayGroups[0] || [];

    const targetSchema = buildArrayOfObjectSchema(prefix, fieldsForIndex, index);

    try {
      targetSchema.validateSync(value, {
        abortEarly: false,
        strict: false,
      });
      return true;
    } catch (err: any) {
      throw err;
    }
  });
};

/* ---------------------------------------------------
  11. Build Validation Schema
--------------------------------------------------- */
export const buildValidationSchema = (sections: any) => {
  const rootShape: Record<string, any> = {};

  Object.keys(sections).forEach((sectionKey) => {
    const section = sections[sectionKey];
    try {
      // License details
      if (sectionKey === "licenseDetails") {
        const { licence = [], registrationDate } = processAttributes(section?.license || []);
        rootShape["licenceDetails"] = Yup.object({
          licence: Yup.array()
            .of(buildArraySchema(licence, "licenceDetails.licence"))
            .required(`Licence details are required`),
          registrationDate: registrationDate
            ? buildFieldSchema(registrationDate)
            : Yup.mixed().nullable(),
        });
        return;
      }

      if (sectionKey === "suggestedDistributors") {
        rootShape["suggestedDistributors"] = Yup.array().of(
          buildArraySchema([section], "suggestedDistributors")
        );
        return;
      }

      // Default fields
      if (sectionKey === "default" && Array.isArray(section)) {
        const defaultShape = buildObjectFromFields(section);
        Object.assign(rootShape, defaultShape.fields);
        return;
      }

      // Other array sections
      if (Array.isArray(section)) {
        rootShape[sectionKey] = buildObjectFromFields(section);
        return;
      }

      // Mixed fallback
      rootShape[sectionKey] = Yup.mixed();
    } catch (err) {
      rootShape[sectionKey] = Yup.mixed();
      return;
    }
  });

  return Yup.object().shape(rootShape);
};

const processAttributes = (data: any) => {
  let registrationDate: any = null;

  const licence = data.map((group: any) =>
    group.filter((item: any) => {
      if (item.attributeKey === "registrationDate") {
        if (!registrationDate) {
          registrationDate = item;
        }
        return false;
      }
      return true;
    })
  );

  return { licence, registrationDate };
};

export const buildValidationRequiredObject = (sections: any) => {
  const rootShape: Record<string, boolean> = {};

  try {
    Object.keys(sections).forEach((sectionKey) => {
      const section = sections[sectionKey];

      // License details
      if (sectionKey === "licenseDetails") {
        const { licence = [], registrationDate } = processAttributes(section?.license || []);

        licence.forEach((licenceGroup: any[], index: number) => {
          licenceGroup.forEach((lic: any) => {
            rootShape[`licenceDetails.licence[${index}].${lic.attributeKey}`] = !!lic.isMandatory;
          });
        });

        rootShape["registrationDate"] = !!registrationDate?.isMandatory;
      }
      if (sectionKey === "suggestedDistributors") {
        section.forEach((x: any) => {
          rootShape[`suggestedDistributors.${x.attributeKey}`] = !!x.isMandatory;
        });
      }

      // Generic array sections
      if (Array.isArray(section)) {
        section.forEach((x: any) => {
          rootShape[x.attributeKey] = !!x.isMandatory;
        });
      }
    });
  } catch (err) {}

  return rootShape;
};

export const getLicenceAndDocType = (sections: any) => {
  const rootShape: Record<string, boolean> = {};

  try {
    sections?.license?.forEach((licenceGroup: any[], index: number) => {
      licenceGroup.forEach((lic: any) => {
        if (lic.attributeKey === "licenceNo" || lic.attributeKey === "licenceValidUpto") {
          rootShape[`licenceTypeId.${index}`] = lic.typeId;
        } else if (lic.attributeKey === "isFileUploaded") {
          rootShape[`docTypeId.${index}`] = lic.typeId;
        }
      });
    });
  } catch (err) {}

  return rootShape;
};
