type MappingKey = "doctors" | "pharmacy" | "hospitals" | "groupHospitals";

const NESTED_KEYS: MappingKey[] = ["doctors", "pharmacy", "hospitals", "groupHospitals"];
const applyMappingAction = (mapped: any, action: boolean) => {
  const finalData = structuredClone(mapped);

  const mappingKeys = ["doctors", "pharmacy", "hospitals"];

  mappingKeys.forEach((key) => {
    const originalList = finalData?.[key];
    const mappedList = mapped?.[key];
    if (!Array.isArray(originalList) || !Array.isArray(mappedList)) return;

    // Map id → mapped item
    const mappedMap = new Map(mappedList.map((item: any) => [item.id, item]));

    finalData[key] = originalList.map((item: any) => {
      const mappedItem = mappedMap.get(item.id);

      // No mapped → keep original
      if (!mappedItem) return { ...item };

      const updatedItem = { ...item };
      if (!action) {
        updatedItem.isApproved = false;
        updatedItem.action = "REJECT";
      } else {
        // CASE 1: mapped has isApproved → do NOT change original
        if (mappedItem.hasOwnProperty("isApproved")) {
          // Keep original isApproved
        } else {
          // CASE 2: mapped missing isApproved → use props action
          updatedItem.isApproved = action;
          updatedItem.action = action ? "APPROVE" : "REJECT";
        }
      }

      // 🔥 Hospitals → check nested pharmacy[]
      if (key === "hospitals" && Array.isArray(item.pharmacy)) {
        const mappedPharmacy = mappedItem?.pharmacy || [];
        const mappedPharmacyMap = new Map(mappedPharmacy.map((p: any) => [p.id, p]));

        updatedItem.pharmacy = item.pharmacy.map((child: any) => {
          const mappedChild = mappedPharmacyMap.get(child.id);

          if (!mappedChild) return { ...child };

          const updatedChild = { ...child };
          if (!action) {
            updatedChild.isApproved = false;
            updatedChild.action = "REJECT";
          } else {
            if (mappedChild.hasOwnProperty("isApproved")) {
              // Keep original
            } else {
              // Use props action
              updatedChild.isApproved = action;
              updatedChild.action = action ? "APPROVE" : "REJECT";
            }
          }
          return updatedChild;
        });
      }

      return updatedItem;
    });
  });

  return finalData;
};

const formatRegisterData = (data: any, isMapping: boolean) => {
  if (!data) return data;

  // ---- generalDetails cleanup ----
  let generalDetails = data.generalDetails;
  if (generalDetails) {
    const { stateName, cityName, ...rest } = generalDetails;
    generalDetails = rest;
  }

  // ---- licenceDetails cleanup ----
  let licenceDetails = data.licenceDetails;
  if (licenceDetails?.licence?.length) {
    licenceDetails = {
      ...licenceDetails,
      licence: licenceDetails.licence.map((lic: any) => {
        const { docTypeId, ...restLicence } = lic;
        return Object.keys(restLicence)?.length ? restLicence : null;
      }).filter(Boolean),
    };
  }

  // ---- mapping cleanup ----
  const { mapping, ...restData } = data;
  const shouldIncludeMapping = mapping && Object.keys(mapping).length > 0;

  return {
    ...restData,
    generalDetails,
    licenceDetails,
    ...((shouldIncludeMapping || isMapping) && { mapping }),
  };
};

const mergeCustomerObjects = (base: any, changes: any) => {
  if (!changes) return base;

  const result = { ...base };

  Object.keys(changes).forEach((key) => {
    const baseVal = base[key];
    const changeVal = changes[key];

    if (
      baseVal &&
      changeVal &&
      typeof baseVal === "object" &&
      typeof changeVal === "object" &&
      !Array.isArray(baseVal) &&
      !Array.isArray(changeVal)
    ) {
      result[key] = mergeCustomerObjects(baseVal, changeVal);
    } else if (Array.isArray(changeVal)) {
      result[key] = changeVal;
    } else {
      result[key] = changeVal;
    }
  });

  return result;
};

const applyMappingApproval = (
  data: any,
  mapped: any,
  divisions: any,
  distributors: any,
  customerGroupId: any
) => {
  const finalData = structuredClone(data);

  const mappingKeys = ["doctors", "pharmacy", "hospitals"];
  mappingKeys.forEach((key) => {
    const originalList = finalData?.mapping?.[key];
    const mappedList = mapped?.[key];

    if (!Array.isArray(originalList) || !Array.isArray(mappedList)) return;

    // Map for fast lookup
    const approveMap = new Map(mappedList.map((item) => [item.id, item.isApproved]));

    finalData.mapping[key] = originalList.map((item) => {
      const mappedValue = approveMap.get(item.id);

      const updatedItem = {
        ...item,
        ...(mappedValue !== null && mappedValue !== undefined
          ? { isApproved: mappedValue, action: "APPROVE" }
          : {}), // ⛔ skip if null/undefined
      };

      // 🔥 For hospitals: check nested pharmacy
      if (key === "hospitals" && Array.isArray(item.pharmacy)) {
        const mappedHospital = mappedList.find((m) => m.id === item.id);

        if (mappedHospital && Array.isArray(mappedHospital.pharmacy)) {
          const nestedApproveMap = new Map(
            mappedHospital.pharmacy.map((p: any) => [p.id, p.isApproved])
          );

          updatedItem.pharmacy = item.pharmacy.map((p: any) => {
            const mappedChildValue = nestedApproveMap.get(p.id);

            return {
              ...p,
              ...(mappedChildValue !== null && mappedChildValue !== undefined
                ? { isApproved: mappedChildValue, action: "APPROVE" }
                : {}), // ⛔ skip if null/undefined
            };
          });
        } else {
          // No mapped pharmacy → keep original values untouched
          updatedItem.pharmacy = item.pharmacy.map((p: any) => ({ ...p }));
        }
      }

      return updatedItem;
    });
  });

  // ✔ Merge without duplicates
  finalData.divisions = mergeUnique(data?.divisions, divisions, "divisionId");
  finalData.distributors = mergeUnique(data?.distributors, distributors, "id");
  if (customerGroupId) {
    finalData.customerGroupId = customerGroupId;
  }
  return finalData;
};

const mergeById = <T extends { id: string | number }>(
  baseArray: T[] = [],
  overrideArray: T[] = []
): T[] => {
  const map = new Map<string | number, T>();

  baseArray.forEach((item) => {
    map.set(Number(item.id), { ...item });
  });

  overrideArray.forEach((item) => {
    map.set(Number(item.id), {
      ...map.get(item.id),
      ...item,
    });
  });

  return Array.from(map.values());
};

const mergeUnique = (original: any[] = [], extra: any[] = [], key: string) => {
  const map = new Map();

  [...original, ...extra].forEach((item) => {
    const id = item[key];
    if (id === undefined || id === null) return;
    map.set(id, { ...map.get(id), ...item });
  });

  return Array.from(map.values());
};

const transform = (item: any) => {
  const { isApproved, ...rest } = item;

  return {
    ...rest,
    ...(isApproved !== null && isApproved !== undefined ? { isApproved: isApproved === true } : {}),
  };
};

const mergeProcessLists = (draftList: any[] = [], actualList: any[] = []) => {
  // Create a map from draft list (id -> object)
  const draftMap = new Map(draftList.map((item) => [Number(item.id), item]));

  // Result array
  const result: any[] = [];

  // First, process actual list
  for (const actualItem of actualList) {
    const id = Number(actualItem.id);

    if (draftMap.has(id)) {
      // If exists in both → return actual
      result.push(actualItem);
      draftMap.delete(id); // remove so remaining are draft-only
    } else {
      // Missing in draft → add actual
      result.push(actualItem);
    }
  }

  // Remaining items exist only in draft → add draft ones
  for (const draftItem of draftMap.values()) {
    result.push(draftItem);
  }

  return result;
};

const mergeWithDelete = (actualMapping: any, draftMapping: any) => {
  if (!draftMapping && !actualMapping) return {};
  if (!draftMapping) return actualMapping;

  const keys = ["hospitals", "doctors", "pharmacy", "groupHospitals"];
  const mapping: any = {};

  keys.forEach((key) => {
    const draftList = draftMapping?.[key] ?? [];
    const actualList = actualMapping?.[key] ?? [];

    const unique = mergeProcessLists(draftList, actualList);
    if (key === "hospitals") {
      mapping[key] = unique?.map((hospital) => {
        const draftHospital = draftList.find((d: any) => d.id == hospital.id);
        const actualHospital = actualList.find((a: any) => a.id == hospital.id);

        const draftPharmacy = draftHospital?.pharmacy ?? [];
        const actualPharmacy = actualHospital?.pharmacy ?? [];

        const pharmacyResult = mergeProcessLists(draftPharmacy, actualPharmacy);

        return {
          ...hospital,
          pharmacy: pharmacyResult,
        };
      });
    } else {
      mapping[key] = unique;
    }
  });

  return mapping;
};

const mappingFormat = (mapping: any) => {
  const updated = {
    // pharmacy
    ...(mapping?.pharmacy && {
      pharmacy: mapping.pharmacy.map(transform),
    }),

    // hospitals with nested pharmacy
    ...(mapping?.hospitals && {
      hospitals: mapping.hospitals.map((h: any) => {
        const hospital = transform(h);

        return {
          ...hospital,
          ...(h?.pharmacy && {
            pharmacy: h.pharmacy.map(transform),
          }),
        };
      }),
    }),

    // doctors
    ...(mapping?.doctors && {
      doctors: mapping.doctors.map(transform),
    }),

    // groupHospitals
    ...(mapping?.groupHospitals && {
      groupHospitals: mapping.groupHospitals.map(transform),
    }),
  };
  return updated;
};

// const findMappingById = (
//     data: any,
//     targetId: any
// ): any | null => {
//     if (!data) return null;

//     // If data itself is an array → loop through it
//     if (Array.isArray(data)) {
//         for (const item of data) {
//             const found = findMappingById(item, targetId);
//             if (found) return found;
//         }
//         return null;
//     }

//     // If data is an object and has id
//     if (typeof data === "object" && data.id === targetId) {
//         return data;
//     }

//     // Traverse known nested keys
//     for (const key of NESTED_KEYS) {
//         if (Array.isArray(data[key])) {
//             const found = findMappingById(data[key], targetId);
//             if (found) return found;
//         }
//     }

//     return null;
// };

const findMappingById = (
  mapping: any,
  customerId?: any,
  tab?: any,
  childTab?: any,
  parentId?: any
) => {
  if (!mapping || !tab) return null;

  // Case 1: Parent + child lookup
  if (parentId && childTab && customerId) {
    const parent = mapping[tab]?.find((e: any) => e?.id == parentId);
    return parent?.[childTab]?.find((e: any) => e?.id == customerId) || null;
  }

  // Case 2: Direct lookup (no parent)
  if (customerId) {
    return mapping[tab]?.find((e: any) => e?.id == customerId) || null;
  }

  return null;
};

const findAndUpdateMapping = (
  mapping: any,
  customerId: any,
  tab: any,
  childTab: any,
  parentId: any,
  updateValue: any
) => {
  const updatedTabData = mapping[tab]?.map((item: any) => {
    if (childTab && parentId && item.id == parentId) {
      return {
        ...item,
        [childTab]: item[childTab]?.map((child: any) =>
          child.id == customerId ? { ...child, ...updateValue } : child
        ),
      };
    }

    if ((!childTab || !parentId) && item.id == customerId) {
      return {
        ...item,
        ...updateValue,
      };
    }

    return item;
  });

  const updatedMapping = {
    ...mapping,
    [tab]: updatedTabData,
  };
  return updatedMapping;
};

const isAllApprovedChecked = (data: any): boolean => {
  if (!data) return true;

  // If array → every item must be valid
  if (Array.isArray(data)) {
    return data.every((item) => isAllApprovedChecked(item));
  }

  // If object
  if (typeof data === "object") {
    // If this object represents a mapping entity
    if ("id" in data) {
      // Missing OR null isApproved → FAIL
      if (data.isApproved === null || data.isApproved === undefined) {
        return false;
      }
    }

    // Traverse only known nested keys (same as findMappingById)
    for (const key of NESTED_KEYS) {
      if (Array.isArray(data[key])) {
        const isValid = isAllApprovedChecked(data[key]);
        if (!isValid) return false;
      }
    }
  }

  return true;
};

const removeKeyFromMapping = (data: any): any => {
  if (!data) return data;

  // Array → recurse
  if (Array.isArray(data)) {
    return data.map((item) => removeKeyFromMapping(item));
  }

  // Object
  if (typeof data === "object") {
    let rest = data;

    // Remove isApproved only if true
    if (data.isApproved == true) {
      const { isApproved, ...remaining } = data;
      rest = remaining;
    }

    // Recurse ONLY known nested mapping keys
    NESTED_KEYS.forEach((key) => {
      if (Array.isArray(rest[key])) {
        rest = {
          ...rest,
          [key]: removeKeyFromMapping(rest[key]),
        };
      }
    });

    return rest;
  }

  return data;
};

const enrichById = (baseList: any[] = [], sourceList: any[] = []) => {
  return baseList.map((item) => {
    const matched = sourceList.find((s) => s.id === item.id);
    return matched ? { ...matched } : { ...item };
  });
};
const addIfNotNull = (obj: any, key: string, value: any) => {
  if (value !== null && value !== undefined) {
    obj[key] = value;
  }
};

const mergeMapping = (baseMapping: any, sourceMapping: any) => {
  const result: any = {};
  const source = sourceMapping || {};

  // doctors
  if (Array.isArray(baseMapping?.doctors)) {
    result.doctors = baseMapping.doctors.map((doctor: any) => {
      const srcDoctor = source?.doctors?.find((d: any) => d.id === doctor.id);

      return {
        ...doctor,
        division: srcDoctor?.division || [],
        distributors: srcDoctor?.distributors || [],
        pharmacy: Array.isArray(doctor.pharmacy)
          ? enrichById(doctor.pharmacy, srcDoctor?.pharmacy || [])
          : doctor.pharmacy,
      };
    });
  }

  // pharmacy
  if (Array.isArray(baseMapping?.pharmacy)) {
    result.pharmacy = enrichById(baseMapping.pharmacy, source?.pharmacy || []);
  }

  // hospitals
  if (Array.isArray(baseMapping?.hospitals)) {
    result.hospitals = enrichById(baseMapping.hospitals, source?.hospitals || []);
  }

  // groupHospitals
  if (Array.isArray(baseMapping?.groupHospitals)) {
    result.groupHospitals = baseMapping.groupHospitals.map((group: any) => {
      const srcGroup = source?.groupHospitals?.find((g: any) => g.id === group.id);

      return {
        ...group,
        doctors: Array.isArray(group.doctors)
          ? enrichById(group.doctors, srcGroup?.doctors || [])
          : group.doctors,
        pharmacy: Array.isArray(group.pharmacy)
          ? enrichById(group.pharmacy, srcGroup?.pharmacy || [])
          : group.pharmacy,
      };
    });
  }

  return result;
};

const addisApproved = (data: any) => {
  const removeFlag = ({ statusName, allMandatoryDocsUploaded, ...rest }: any) => rest;

  return {
    ...(data.mapping?.hospitals && {
      hospitals: data.mapping?.hospitals?.map((h: any) => ({
        ...removeFlag(h),
        isApproved: true,
        ...(h?.pharmacy && {
          pharmacy: h?.pharmacy?.map((ps: any) => ({
            ...removeFlag(ps),
            isApproved: true,
          })),
        }),
      })),
    }),
    ...(data.mapping?.pharmacy && {
      pharmacy: data.mapping?.pharmacy?.map((h: any) => ({
        ...removeFlag(h),
        isApproved: true,
      })),
    }),
    ...(data.mapping?.doctors && {
      doctors: data.mapping?.doctors?.map((h: any) => ({
        ...removeFlag(h),
        isApproved: true,
      })),
    }),
    ...(data.mapping?.groupHospitals && {
      groupHospitals: data.mapping?.groupHospitals?.map((h: any) => ({
        ...removeFlag(h),
        isApproved: true,
      })),
    }),
  };
};

function transformCustomerData(apiData: any) {
  const d = apiData;

  return {
    typeId: d.typeId,
    categoryId: d.categoryId,
    subCategoryId: d.subCategoryId,
    licenceDetails: {
      licence: (d.licenceDetails?.licence || []).map((l: any) => ({
        licenceTypeId: l.licenceTypeId,
        licenceNo: l.licenceNo,
        licenceValidUpto: l.licenceValidUpto,
        hospitalCode: l.hospitalCode,
        licenceTypeCode: l.licenceTypeCode,
        licenceTypeName: l.licenceTypeName,
      })),
      registrationDate: d.licenceDetails?.registrationDate,
    },

    customerId: Number(d.id),
    stgCustomerId: Number(d.id),
    customerDocs: (d.docType || []).map((doc: any) => ({
      s3Path: doc.s3Path,
      docTypeId: Number(doc.doctypeId),
      fileName: doc.fileName,
      customerId: Number(d.id),
      id: Number(doc.docId),
    })),

    isBuyer: d.isBuyer,
    customerGroupId: d.groupDetails?.customerGroupId,
    generalDetails: {
      name: d.generalDetails?.customerName,
      shortName: d.generalDetails?.shortName,
      address1: d.generalDetails?.address1,
      address2: d.generalDetails?.address2,
      address3: d.generalDetails?.address3,
      address4: d.generalDetails?.address4,
      pincode: d.generalDetails?.pincode,
      area: d.generalDetails?.area,
      cityId: d.generalDetails?.cityId,
      stateId: d.generalDetails?.stateId,
      ownerName: d.generalDetails?.ownerName,
      clinicName: d.generalDetails?.clinicName,
      specialist: d.generalDetails?.specialist,
      areaId: d.generalDetails?.areaId,
    },
    securityDetails: {
      mobile: d.securityDetails?.mobile,
      email: d.securityDetails?.email,
      panNumber: d.securityDetails?.panNumber,
      gstNumber: d.securityDetails?.gstNumber,
    },
    mapping: {
      hospitals: (d.mapping?.hospitals || []).map((item: any) => ({
        id: Number(item.customerId),
        isNew: false,
      })),

      doctors: (d.mapping?.doctors || []).map((item: any) => ({
        id: Number(item.customerId),
        isNew: false,
      })),

      pharmacy: (d.mapping?.pharmacy || []).map((item: any) => ({
        id: Number(item.customerId),
        isNew: false,
      })),

      groupHospitals: (d.mapping?.groupHospitals || []).map((item: any) => ({
        id: Number(item.customerId),
        isNew: false,
      })),
    },
    suggestedDistributors: (d.suggestedDistributors || []).map((s: any) => ({
      distributorCode: s.distributorCode,
      distributorName: s.distributorName,
      city: s.city,
      customerId: Number(s.customerId),
    })),
    isEmailVerified: d.isEmailVerified,
    isMobileVerified: d.isMobileVerified,
    isExisting: d.isExisting,
    divisions: [],
    isChildCustomer: false,
    stationCode: d.stationCode,
    isAssignedToCustomer: false,
  };
}

const validateIsDocumentUploaded = (data: any) => {
  const hospitalValid =
    data?.hospitalIds?.every(
      (e: any) =>
        (e?.isUploadedDocument === true || e?.isProcessed == false) &&
        (e?.pharmacies?.every(
          (p: any) => p?.isUploadedDocument === true || e?.isProcessed == false
        ) ??
          true)
    ) ?? true;

  const pharmacyValid =
    data?.pharmacyIds?.every(
      (e: any) => e?.isUploadedDocument === true || e?.isProcessed == false
    ) ?? true;

  const doctorValid =
    data?.doctorIds?.every((e: any) => e?.isUploadedDocument === true || e?.isProcessed == false) ??
    true;

  const groupHospitalValid =
    data?.groupHospitalIds?.every(
      (e: any) => e?.isUploadedDocument === true || e?.isProcessed == false
    ) ?? true;

  return hospitalValid && pharmacyValid && doctorValid && groupHospitalValid;
};

const isArrayEmpty = (arr: any) => (arr?.length ?? 0) === 0;

const resolveSingleGroupHospital = (draftList: any[], actualList: any[]) => {
  const actual = actualList?.[0];
  const draft = draftList?.[0];
  if (!actual && draft) return draftList;
  if (!actual) return [];

  const matchIndex = draftList.findIndex((d) => d?.id === actual?.id);
  if (matchIndex === -1) {
    return [actual];
  }
  const matchedDraft = draftList[matchIndex];
  if (!matchedDraft?.isDeleted) {
    return [matchedDraft];
  }
  const secondDraft = draftList.find((_, i) => i !== matchIndex);
  if (secondDraft) {
    return [secondDraft];
  }
  return [];
};

const processLists = (draftList: any[], actualList: any[]) => {
  const deletedIds = new Set(
    draftList.filter((item) => item?.isDeleted).map((item) => Number(item?.id))
  );

  const actualMap = new Map(
    actualList
      .filter((item) => !deletedIds.has(Number(item?.id)))
      .map((item) => [Number(item.id), { ...item, id: Number(item.id) }])
  );

  const resultMap = new Map(actualMap);

  draftList
    .filter((item) => !item?.isDeleted)
    .forEach((draft) => {
      const id = Number(draft.id);
      const actual = actualMap.get(id);

      resultMap.set(id, {
        ...(actual ?? {}),
        ...draft,
        id,
        statusName: actual?.statusName ?? draft?.statusName,
        cityName: actual?.cityName ?? draft?.cityName,
        customerName: actual?.customerName ?? draft?.customerName,
      });
    });

  return {
    unique: Array.from(resultMap.values()),
  };
};

const deepMappingWithDraft = (draftMapping: any, actualMapping: any) => {
  if (!draftMapping && !actualMapping) return {};
  if (!draftMapping) return actualMapping;

  const keys = ["hospitals", "doctors", "pharmacy", "groupHospitals"];
  const mapping: any = {};

  keys.forEach((key) => {
    const draftList = draftMapping?.[key] ?? [];
    const actualList = actualMapping?.[key] ?? [];

    const { unique } = processLists(draftList, actualList);
    if (key === "groupHospitals") {
      mapping[key] = resolveSingleGroupHospital(draftList, actualList);
      return;
    }

    if (key === "hospitals") {
      mapping[key] = unique.map((hospital) => {
        const draftHospital = draftList.find((d: any) => d.id == hospital.id);
        const actualHospital = actualList.find((a: any) => a.id == hospital.id);

        const draftPharmacy = draftHospital?.pharmacy ?? [];
        const actualPharmacy = actualHospital?.pharmacy ?? [];

        const pharmacyResult = processLists(draftPharmacy, actualPharmacy);

        return {
          ...hospital,
          pharmacy: pharmacyResult.unique,
        };
      });
    } else {
      mapping[key] = unique;
    }
  });

  return mapping;
};

const isDeletedCheck = (
  currentMapping: any,
  actualMapping: any,
  format?: boolean,
  payLoad: any = { isDeleted: true, isApproved: false }
) => {
  if (!actualMapping && !currentMapping) return {};
  if (!actualMapping) return currentMapping;

  const keys = ["hospitals", "doctors", "pharmacy", "groupHospitals"];
  const mapping: any = {};

  const markMissingAsDeleted = (currentList: any[], actualList: any[]) => {
    const currentIds = new Set(currentList.map((item) => item?.id));

    const missing = actualList
      .filter((item) => !currentIds.has(Number(item?.id)))
      .map((item) => ({ ...item, ...payLoad }));

    return [...currentList, ...missing];
  };

  keys.forEach((key) => {
    const currentList = currentMapping?.[key] ?? [];
    const actualList = actualMapping?.[key] ?? [];

    // Special handling for hospitals (nested pharmacy)
    if (key === "hospitals") {
      mapping[key] = markMissingAsDeleted(currentList, actualList).map((hospital: any) => {
        const currentHospital = currentList.find((c: any) => c.id == hospital.id);
        const actualHospital = actualList.find((a: any) => a.id == hospital.id);

        const currentPharmacy = currentHospital?.pharmacy ?? [];
        const actualPharmacy = actualHospital?.pharmacy ?? [];

        return {
          ...hospital,
          pharmacy: markMissingAsDeleted(currentPharmacy, actualPharmacy),
        };
      });
      return;
    }

    // Default behavior for other keys
    mapping[key] = markMissingAsDeleted(currentList, actualList);
  });
  if (format) {
    const formattedData = {
      hospitals: mapping?.hospitals
        ?.map((h: any) => ({
          id: h?.id,
          isNew: h?.isNew,
          customerName: h?.customerName,
          cityName: h?.cityName,
          customerCode: h?.customerCode,
          isProcessed: h?.isProcessed,
          statusName: h?.statusName,
          allMandatoryDocsUploaded: h?.allMandatoryDocsUploaded,
          isApproved: h?.isApproved,
          pharmacy: h?.pharmacy
            ?.map((ps: any) => ({
              id: ps?.id,
              isNew: ps?.isNew,
              customerName: ps?.customerName,
              cityName: ps?.cityName,
              customerCode: ps?.customerCode,
              statusName: ps?.statusName,
              isProcessed: ps?.isProcessed,
              allMandatoryDocsUploaded: ps?.allMandatoryDocsUploaded,
              isApproved: ps?.isApproved,
            }))
            ?.filter(Boolean),
        }))
        ?.filter(Boolean),

      doctors: mapping?.doctors
        ?.map((d: any) => ({
          id: d?.id,
          isNew: d?.isNew,
          customerName: d?.customerName,
          cityName: d?.cityName,
          customerCode: d?.customerCode,
          statusName: d?.statusName,
          isProcessed: d?.isProcessed,
          allMandatoryDocsUploaded: d?.allMandatoryDocsUploaded,
          isApproved: d?.isApproved,
        }))
        ?.filter(Boolean),

      pharmacy: mapping?.pharmacy
        ?.map((p: any) => ({
          id: p?.id,
          isNew: p?.isNew,
          customerName: p?.customerName,
          cityName: p?.cityName,
          customerCode: p?.customerCode,
          statusName: p?.statusName,
          isProcessed: p?.isProcessed,
          allMandatoryDocsUploaded: p?.allMandatoryDocsUploaded,
          isApproved: p?.isApproved,
        }))
        ?.filter(Boolean),

      groupHospitals: mapping?.groupHospitals
        ?.map((p: any) => ({
          id: p?.id,
          isNew: p?.isNew,
          customerName: p?.customerName,
          cityName: p?.cityName,
          customerCode: p?.customerCode,
          statusName: p?.statusName,
          isProcessed: p?.isProcessed,
          allMandatoryDocsUploaded: p?.allMandatoryDocsUploaded,
          isApproved: p?.isApproved,
        }))
        ?.filter(Boolean),
    };

    return Object.fromEntries(
      Object.entries(formattedData).filter(([_, value]) => Array.isArray(value) && value.length > 0)
    );
  }
  return mapping;
};

const transformLicenceResponce = (license: any[], licOrder: any[], documents: any[]) => {
  const licenceResult: any[] = [];
  licOrder?.forEach((la) => {
    const licenceTypeId =
      la?.find((x: any) => x.attributeKey == "licenceNo")?.typeId ||
      la?.find((x: any) => x.attributeKey == "licenceValidUpto")?.typeId;
    const licence = license.find((ls) => ls?.licenceTypeId == licenceTypeId);
    if (licence) {
      licenceResult.push({
        licenceTypeId: licence?.licenceTypeId ?? null,
        licenceNo: licence?.licenceNo ?? "",
        hospitalCode: licence?.hospitalCode ?? "",
        licenceTypeCode: licence?.licenceTypeCode ?? "",
        licenceTypeName: licence?.licenceTypeName ?? "",
        licenceValidUpto: licence?.licenceValidUpto ? new Date(licence?.licenceValidUpto) : null,
        docTypeId: licence?.docTypeId ?? null,
        isFileUploaded:
          documents?.some(
            (x: any) =>
              String(x?.doctypeId || x?.doctypeId || x?.docTypeId || x?.doctypeId || "") ===
              String(licence?.doctypeId || licence?.docTypeId || "")
          ) || false,
      });
    } else {
      licenceResult.push({
        licenceTypeId: null,
        licenceNo: "",
        licenceValidUpto: null,
        isFileUploaded: false,
        licenceTypeCode: "",
        licenceTypeName: "",
        docTypeId: null,
      });
    }
  });
  if (licenceResult?.length) {
    return licenceResult;
  } else {
    return (
      license.map((lic: any) => ({
        licenceTypeId: lic.licenceTypeId ?? null,
        licenceNo: lic.licenceNo ?? "",
        hospitalCode: lic.hospitalCode ?? "",
        licenceTypeCode: lic.licenceTypeCode ?? "",
        licenceTypeName: lic.licenceTypeName ?? "",
        licenceValidUpto: lic.licenceValidUpto ? new Date(lic.licenceValidUpto) : null,
        docTypeId: lic?.docTypeId ?? null,
        isFileUploaded:
          documents?.some(
            (x: any) =>
              String(x?.doctypeId || x?.doctypeId || x?.docTypeId || x?.doctypeId || "") ===
              String(lic?.doctypeId || lic?.docTypeId || "")
          ) || false,
      })) ?? [
        {
          licenceTypeId: null,
          licenceNo: "",
          licenceValidUpto: null,
          isFileUploaded: false,
          licenceTypeCode: "",
          licenceTypeName: "",
          docTypeId: null,
        },
      ]
    );
  }
};

export {
  mergeWithDelete,
  isDeletedCheck,
  deepMappingWithDraft,
  validateIsDocumentUploaded,
  transformCustomerData,
  formatRegisterData,
  mergeCustomerObjects,
  applyMappingApproval,
  mappingFormat,
  findMappingById,
  findAndUpdateMapping,
  isAllApprovedChecked,
  removeKeyFromMapping,
  applyMappingAction,
  mergeMapping,
  addisApproved,
  isArrayEmpty,
  transformLicenceResponce,
};
