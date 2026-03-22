import { Assets } from "@app/components/assets";
import { Control, UseFormSetValue, useWatch } from "react-hook-form";
import { RegistrationFormType } from "../page";
import { useEffect, useMemo, useState } from "react";
import { setMappingDraftId, setRemoveDraftMappingModel } from "@app/lib/services/reducers";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { useRemoveMappingCustomerMutation } from "@app/lib/services/api";

type EntitySelectProps = {
  type: "Doctor" | "Hospital" | "Pharmacy" | "GroupHospital";
  control: Control<RegistrationFormType>;
  setValue?: UseFormSetValue<RegistrationFormType>;
  setModalOpen: (val: boolean) => void;
  setAddModalOpen: (val: boolean) => void;
  setCustomerOpen: (val: string, isStaging: boolean, type: string, customerName?: string) => void;
  setAddCustomerModalType: (val: string) => void;
  singleSelect?: boolean;
  onChange?: (val: { hospitalName: string; pharmacies: any[] }[]) => void;
  setSelectedHospitalIndex?: (val: number) => void;
  selectedType?: number;
  selectedCategory?: number;
  setLinkedPharmacyModal?: (val: boolean) => void;
  groupHospitals?: Hospital[];
  setRemovedPharmacyId?: (val: string | number | undefined) => void;
  setSelectedHospitalId?: any;
  setRemovedHospId?: (val: number | string | undefined) => void;
  disabled?: boolean;
  setAddCustomerTriggerSource?: (val: string) => void;
  setCustomerMapping: (val: any) => void;
};
type Pharmacy = {
  pharmacyName?: string;
  customerName?: string;
  isNew?: boolean;
  isProcessed?: boolean;
  hospitalId?: string;
  customerId?: string;
  pharmacyId?: string;
  isUploadedDocument?: boolean;
};

type Hospital = {
  customerId: string;
  hospitalId?: string;
  hospitalName: string;
  isNew?: boolean;
  isProcessed?: boolean;
  pharmacies: Pharmacy[];
  isUploadedDocument?: boolean;
};
type singleHospital = {
  customerId: string;
  hospitalId?: string;
  hospitalName: string;
  pharmacies: Pharmacy[];
  isUploadedDocument?: boolean;
};

type Doctor = {
  doctorName: string;
  doctorId: string;
  isNew?: boolean;
  isProcessed?: boolean;
  isUploadedDocument?: boolean;
};

export const EntitySelect: React.FC<EntitySelectProps> = ({
  type,
  control,
  setModalOpen,
  setAddModalOpen,
  setCustomerOpen,
  singleSelect,
  onChange,
  setSelectedHospitalIndex,
  selectedType,
  selectedCategory,
  setAddCustomerModalType,
  setValue,
  setLinkedPharmacyModal,
  setRemovedPharmacyId,
  setSelectedHospitalId,
  setRemovedHospId,
  disabled = false,
  setAddCustomerTriggerSource,
  setCustomerMapping,
}) => {
  const [pharmaciesvalue, setPharmaciesValue] = useState<Pharmacy[]>([]);
  const [hospitalValue, setHospitalvalue] = useState<Hospital[]>([]);

  const doctors = useWatch({ control, name: "mapping.doctorIds" }) as Doctor[] | undefined;
  const groupHospitals = useWatch({ control, name: "mapping.groupHospitalIds" }) as
    | Hospital[]
    | undefined;
  const pharmacies = useWatch({ control, name: "mapping.pharmacyIds" }) as Pharmacy[] | undefined;
  const hospitals = useWatch({ control, name: "mapping.hospitalIds" }) as Hospital[] | undefined;
  const hasPharmacy = useWatch({ control, name: "mapping.hasPharmacy" }) as boolean | undefined;
  const hasGroupCorporateHospital = useWatch({
    control,
    name: "mapping.groupCorporateHospital",
  }) as boolean | undefined;

  const doctorCount = Array.isArray(doctors) ? doctors.length : 0;
  const hospitalCount = Array.isArray(hospitals) ? hospitals.length : 0;
  const pharmaciesCount = Array.isArray(pharmacies) ? pharmacies.length : 0;
  const dispatch = useAppDispatch();
  const removeDraftMappingModel = useAppSelector((s) => s.common.removeDraftMappingModel);
  const MAX_DOCTORS = 4;
  const canAddDoctor = doctorCount < MAX_DOCTORS;

  useEffect(() => {
    if (!hasGroupCorporateHospital && groupHospitals && groupHospitals?.length) {
      // setValue?.("mapping.groupHospitalIds", []);
      dispatch(
        setRemoveDraftMappingModel({
          show: true,
          ids: [groupHospitals?.map((e) => Number(e?.hospitalId))],
          name: "groupHospitalIds",
        })
      );
    }
  }, [hasGroupCorporateHospital]);

  useEffect(() => {
    if (removeDraftMappingModel?.isRemove) {
      removeLine(
        removeDraftMappingModel.name,
        removeDraftMappingModel?.ids[0].toString(),
        removeDraftMappingModel.subName
      );
      dispatch(setRemoveDraftMappingModel({ show: false, ids: [], name: "" }));
    }
  }, [removeDraftMappingModel]);

  const removeLine = (name: string, id: any, hospitalName?: string) => {
    if (name == "doctorIds") {
      const updated = (doctors || []).filter((d) => Number(d.doctorId) !== Number(id));
      setValue?.("mapping.doctorIds", updated);
    } else if (name == "hospital") {
      const updatedHospitals = hospitals?.filter((h) => Number(h.hospitalId) !== Number(id));
      onChange?.(updatedHospitals ?? []);
      setRemovedHospId?.(id);
    } else if (name == "pharmacy") {
      const updatedPharmacies = hospitals?.map((h) => {
        if (h.hospitalName === hospitalName) {
          return {
            ...h,
            pharmacies: h.pharmacies.filter((p) => Number(p.pharmacyId) !== Number(id)),
          };
        }
        return h;
      });

      onChange?.(updatedPharmacies ?? []);
      setRemovedPharmacyId?.(id);
    } else if (name == "pharmacyIds") {
      const updated = (pharmacies || []).filter((p) => Number(p.pharmacyId) !== Number(id));
      setValue?.("mapping.pharmacyIds", updated);

      setRemovedPharmacyId?.(id);
    }
  };

  switch (type) {
    case "Doctor":
      return (
        <>
          <div>
            <div className="relative w-full">
              <input
                type="text"
                readOnly
                value={
                  doctors?.length
                    ? `${doctors.length} Doctor${doctors.length > 1 ? "s" : ""} Selected`
                    : ""
                }
                disabled={disabled}
                onClick={() => setModalOpen(true)}
                placeholder="Search Doctor name/code"
                className="peer w-full rounded-lg border border-border bg-white px-3 py-3 text-sm cursor-pointer focus:outline-none mb-2"
              />

              {/* Floating label shows only if a doctor is selected */}
              {doctors?.length ? (
                <label className="absolute left-3 -top-2.5 bg-white px-1 text-xs text-muted-foreground transition-all">
                  Doctor
                </label>
              ) : null}

              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                <Assets.SelectDown className="w-4 h-4 opacity-50" />
              </span>
            </div>

            {/* Selected doctors list */}
            {Array.isArray(doctors) &&
              doctors.length > 0 &&
              doctors.map((doc: Doctor) => (
                <div
                  key={doc?.doctorId}
                  className={`flex flex-col gap-1 my-1 rounded-lg p-1.5 relative border border-border mb-2
${doc?.isUploadedDocument
                      ? "bg-[linear-gradient(90deg,#DAFFF0_0%,#FFFFFF_100%)]"
                      : "bg-[linear-gradient(90deg,#F5F5F6_0%,#FFFFFF_100%)]"
                    }`}
                >
                  <div className="flex justify-between items-center gap-5">
                    <div className="flex gap-1">
                      <span
                        className={`flex items-center gap-2 break-all font-medium ${(doc?.isNew || !doc?.isProcessed || doc?.isUploadedDocument) && !disabled ? "text-foreground underline cursor-pointer" : "text-disabledDark"}`}
                        onClick={(e) => {
                          if (disabled) return;
                          e.stopPropagation();
                          if (!doc?.isProcessed) {
                            setAddModalOpen(true);
                            setAddCustomerModalType("Doctor/Clinic");
                            dispatch(setMappingDraftId(Number(doc?.doctorId)));
                          } else {
                            setAddCustomerModalType("Doctor/Clinic");
                            setCustomerOpen(
                              doc?.doctorId ?? "",
                              doc?.isNew ?? true,
                              doc?.isUploadedDocument ? "details" : "upload"
                            );
                            setCustomerMapping({});
                          }
                        }}
                      >
                        {doc?.isUploadedDocument && <Assets.DocumentUpload />}
                        {doc?.doctorName}
                      </span>
                      {!doc?.isProcessed ? (
                        <span className="text-disabledDark mr-3">(Draft)</span>
                      ) : (
                        ""
                      )}
                    </div>
                    <button
                      disabled={disabled}
                      onClick={() => {
                        if (!doc?.isProcessed && doc?.doctorId) {
                          dispatch(
                            setRemoveDraftMappingModel({
                              show: true,
                              ids: [Number(doc?.doctorId)],
                              name: "doctorIds",
                            })
                          );
                        } else {
                          removeLine("doctorIds", doc.doctorId);
                        }
                      }}
                      className="text-disabledDark cursor-pointer"
                    >
                      <Assets.DarkCloseIcon className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

            {/* Add New Doctor button */}
            {/* {!disabled && (
              <p
                onClick={(e) => {
                  e.stopPropagation(); // Prevent opening the select modal
                  setAddCustomerModalType("Doctor");
                  setCustomerOpen("", true, "upload");
                }}
                className="text-selectedBorder text-sm cursor-pointer mt-2"
              >
                + Add New Doctor
              </p>
            )} */}
            {!disabled && (
              <p
                onClick={(e) => {
                  if (!canAddDoctor) return;
                  e.stopPropagation();
                  setAddCustomerModalType("Doctor/Clinic");
                  setCustomerOpen("", true, "upload");
                  setCustomerMapping({});
                }}
                className={`text-sm mt-2 ${canAddDoctor
                  ? "text-selectedBorder cursor-pointer"
                  : "text-disabled cursor-not-allowed"
                  }`}
              >
                + Add New Doctor / Clinic <br />
                {!canAddDoctor && " (Maximum 4 doctors allowed) "}
                {/* {!canAddDoctor && (<span className="text-danger">(Maximum 4 doctors allowed)</span>)} */}
              </p>
            )}
          </div>
        </>
      );
    case "GroupHospital":
      const GroupHosFullName = groupHospitals?.length
        ? +groupHospitals?.length + " Hospital Selected"
        : "";
      return (
        <div>
          <>
            {/*  Single-select → input box */}
            <div className={hasGroupCorporateHospital ? "" : "pointer-events-none opacity-50"}>
              <div className="relative w-full ">
                <input
                  type="text"
                  readOnly
                  disabled={disabled}
                  onClick={() => setModalOpen(true)}
                  value={GroupHosFullName}
                  placeholder="Search hospital name/code"
                  className="peer w-full rounded-lg border border-border bg-white px-3 py-3 text-sm cursor-pointer focus:outline-none"
                />

                {GroupHosFullName && (
                  <label className="absolute left-3 -top-2.5 bg-white px-1 text-xs text-muted-foreground transition-all">
                    Hospital
                  </label>
                )}

                {/* Clear Button */}
                {/* {GroupShortName && (
                    <span
                      className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
                      onClick={(e) => {
                        if (!disabled) {
                          e.stopPropagation();
                          setValue?.("mapping.groupHospitalIds", []); // Clear value
                        }
                      }}
                    >
                      <Assets.Cancel className="w-4 h-4 opacity-50" />
                    </span>
                  )} */}
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                  <Assets.SelectDown className="w-4 h-4 opacity-50" />
                </span>
              </div>
            </div>
            {groupHospitals?.map((hospital: Hospital, index: number) => (
              <>
                {/* {(!hospital?.isProcessed) && ( */}
                <div
                  key={hospital?.hospitalId}
                  className={`flex flex-col gap-1 rounded-lg p-1.5 relative border border-border mb-2 mt-4
${hospital?.isUploadedDocument
                      ? "bg-gradient-to-r from-[#DAFFF0] to-white"
                      : "bg-gradient-to-r from-[#F5F5F6] to-white"
                    }`}
                >
                  <div className="flex justify-between items-center gap-5">
                    <div className="flex gap-1">
                      <span
                        className={`flex items-center gap-2 break-all font-medium ${(hospital?.isNew || !hospital?.isProcessed || hospital?.isUploadedDocument) && !disabled ? "text-foreground underline cursor-pointer" : "text-disabledDark"}`}
                        onClick={(e) => {
                          if (disabled) return;
                          e.stopPropagation();
                          setAddCustomerModalType("GroupHospital");
                          if (!hospital?.isProcessed) {
                            setAddModalOpen(true);
                            dispatch(setMappingDraftId(Number(hospital?.hospitalId)));
                          } else {
                            setCustomerOpen(
                              hospital?.hospitalId ?? "",
                              hospital?.isNew ?? true,
                              hospital?.isUploadedDocument ? "details" : "upload"
                            );
                            setCustomerMapping({});
                          }
                        }}
                      >
                        {hospital?.isUploadedDocument && <Assets.DocumentUpload />}
                        {hospital?.hospitalName}
                      </span>
                      {!hospital?.isProcessed ? (
                        <span className="text-disabledDark whitespace-nowrap">(Draft)</span>
                      ) : (
                        ""
                      )}
                    </div>
                    <button
                      className="text-disabledDark cursor-pointer"
                      disabled={disabled}
                      onClick={() => {
                        if (!hospital?.isProcessed && hospital?.hospitalId) {
                          dispatch(
                            setRemoveDraftMappingModel({
                              show: true,
                              ids: [Number(hospital?.hospitalId)],
                              name: "hospital",
                            })
                          );
                        } else {
                          removeLine("hospital", hospital.hospitalId);
                        }
                      }}
                    >
                      <Assets.DarkCloseIcon className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                {/* )} */}
              </>
            ))}

            {!disabled && (!groupHospitals || groupHospitals.length === 0) && (
              <p
                onClick={(e) => {
                  e.stopPropagation();
                  setAddCustomerModalType("GroupHospital");
                  setCustomerOpen("", true, "upload");
                  setCustomerMapping({});
                }}
                className="text-selectedBorder text-sm cursor-pointer mt-2"
              >
                + Add Group Hospital
              </p>
            )}
          </>
        </div>
      );

    case "Hospital":
      const fullName = hospitals?.length ? hospitals?.length + " Hospital Selected" : "";
      return (
        <>
          {singleSelect && hospitals ? (
            <>
              <div>
                <div className="relative w-full">
                  {/* Input */}
                  <input
                    type="text"
                    readOnly
                    value={fullName}
                    placeholder="Search hospital name/code"
                    className="peer w-full rounded-lg border border-border bg-white px-3 py-3 text-sm cursor-pointer focus:outline-none"
                    disabled={disabled}
                    onClick={() => setModalOpen(true)}
                  />

                  {/* Floating Label */}
                  {fullName && (
                    <label className="absolute left-3 -top-2.5 bg-white px-1 text-xs text-muted-foreground">
                      Hospital
                    </label>
                  )}

                  {/* Clear Button */}
                  {/* {shortName && (
                    <span
                      className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer"
                      onClick={(e) => {
                        if (!disabled) {
                          e.stopPropagation();
                          setValue?.("mapping.hospitalIds", []); // Clear value
                        }
                      }}
                    >
                      <Assets.Cancel className="w-4 h-4 opacity-50" />
                    </span>
                  )} */}

                  {/* Dropdown Icon */}
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                    <Assets.SelectDown className="w-4 h-4 opacity-50" />
                  </span>
                </div>
              </div>
              {hospitals?.map((hospital: Hospital, index: number) => (
                <>
                  {/* {(hospital?.isNew || !hospital?.isProcessed) && ( */}
                  <div
                    key={hospital?.hospitalId}
                    className={`flex flex-col gap-1 my-1 rounded-lg p-1.5 relative border border-border mt-3 ${hospital?.isUploadedDocument
                      ? "bg-gradient-to-r from-[#DAFFF0] to-white"
                      : "bg-gradient-to-r from-[#F5F5F6] to-white"
                      }`}
                  >
                    <div className="flex justify-between items-center gap-5">
                      <div className="flex gap-1">
                        <span
                          className={`flex items-center gap-1.5 break-all font-medium ${(hospital?.isNew || !hospital?.isProcessed || hospital?.isUploadedDocument) && !disabled ? "text-foreground underline cursor-pointer" : "text-disabledDark"}`}
                          onClick={(e) => {
                            if (disabled) return;
                            e.stopPropagation();
                            setAddCustomerModalType("Hospital");
                            if (!hospital?.isProcessed) {
                              setAddModalOpen(true);
                              dispatch(setMappingDraftId(Number(hospital?.hospitalId)));
                            } else {
                              setCustomerOpen(
                                hospital?.hospitalId ?? "",
                                hospital.isNew ?? true,
                                hospital?.isUploadedDocument ? "details" : "upload"
                              );
                              setCustomerMapping({});
                            }
                          }}
                        >
                          {hospital?.isUploadedDocument && <Assets.DocumentUpload />}
                          {hospital?.hospitalName}
                        </span>
                        {!hospital?.isProcessed ? (
                          <span className="text-disabledDark mr-3">(Draft)</span>
                        ) : (
                          ""
                        )}
                      </div>
                      <button
                        disabled={disabled}
                        className="text-disabledDark cursor-pointer"
                        onClick={() => {
                          if (!hospital?.isProcessed && hospital?.hospitalId) {
                            dispatch(
                              setRemoveDraftMappingModel({
                                show: true,
                                ids: [Number(hospital?.hospitalId)],
                                name: "hospital",
                              })
                            );
                          } else {
                            removeLine("hospital", hospital.hospitalId);
                          }
                        }}
                      >
                        <Assets.DarkCloseIcon className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  {/* )} */}
                </>
              ))}

              {/* Add New Hospital — Correct Logic */}
              {!disabled && (!hospitals || hospitals.length === 0) && (
                <p
                  onClick={(e) => {
                    if (!disabled) {
                      e.stopPropagation();
                      setAddCustomerModalType("Hospital");
                      setCustomerOpen("", true, "upload");
                      setCustomerMapping({});
                    }
                  }}
                  className="text-selectedBorder text-sm cursor-pointer mt-3"
                >
                  + Add New Hospital
                </p>
              )}
            </>
          ) : (
            <>
              <div>
                <div className="relative w-full">
                  <input
                    type="text"
                    readOnly
                    value={
                      hospitals?.length
                        ? `${hospitals.length} Hospital${hospitals.length > 1 ? "s" : ""} selected`
                        : ""
                    }
                    disabled={disabled}
                    onClick={() => setModalOpen(true)}
                    placeholder="Search hospital name/code"
                    className="peer w-full rounded-lg border border-border bg-white px-3 py-3 text-sm cursor-pointer focus:outline-none"
                  />
                  <label className="absolute left-3 -top-2.5 bg-white px-1 text-xs text-muted-foreground transition-all">
                    Hospital
                  </label>
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                    <Assets.SelectDown className="w-4 h-4 opacity-50" />
                  </span>
                </div>
              </div>
              {hospitals?.map((hospital: Hospital, index: number) => (
                <div
                  key={hospital?.hospitalId}
                  className={`flex flex-col gap-1 rounded-lg my-1 p-3 relative border border-border ${hospital?.isUploadedDocument
                    ? "bg-gradient-to-r from-[#DAFFF0] to-white"
                    : "bg-gradient-to-r from-[#F5F5F6] to-white"
                    }`}
                >
                  <div className="flex justify-between items-center gap-5">
                    <div className="flex gap-1">
                      <span
                        className={`flex items-center gap-2 break-all font-medium ${(hospital?.isNew || !hospital?.isProcessed || hospital?.isUploadedDocument) && !disabled ? "text-foreground underline cursor-pointer" : "text-disabledDark"}`}
                        onClick={(e) => {
                          if (disabled) return;
                          e.stopPropagation();
                          if (!hospital?.isProcessed) {
                            setAddCustomerModalType("Hospital");
                            setAddModalOpen(true);
                            dispatch(setMappingDraftId(Number(hospital?.hospitalId)));
                          } else {
                            setAddCustomerModalType("Hospital");
                            setCustomerOpen(
                              hospital?.hospitalId ?? "",
                              hospital?.isNew ?? true,
                              hospital?.isUploadedDocument ? "details" : "upload"
                            );
                            setCustomerMapping({});
                          }
                        }}
                      >
                        {hospital?.isUploadedDocument && <Assets.DocumentUpload />}
                        {hospital?.hospitalName}
                      </span>
                      {!hospital?.isProcessed ? (
                        <span className="text-disabledDark mr-3">(Draft)</span>
                      ) : (
                        ""
                      )}
                    </div>
                    <button
                      className="text-disabledDark cursor-pointer"
                      disabled={disabled}
                      onClick={() => {
                        if (!hospital?.isProcessed && hospital?.hospitalId) {
                          dispatch(
                            setRemoveDraftMappingModel({
                              show: true,
                              ids: [Number(hospital?.hospitalId)],
                              name: "hospital",
                            })
                          );
                        } else {
                          removeLine("hospital", hospital.hospitalId);
                        }
                      }}
                    >
                      <Assets.DarkCloseIcon className="w-3 h-3" />
                    </button>
                  </div>

                  {(hospital?.pharmacies ?? []).length > 0 && (
                    <p className="text-[#909090] font-semibold text-[14px]">Pharmacies</p>
                  )}

                  {(hospital?.pharmacies ?? []).map((pharmacy) => (
                    <div
                      key={pharmacy.pharmacyId}
                      className="flex items-center justify-between bg-white border border-border rounded-xl px-2 py-1 mb-1 max-w-[250px] overflow-hidden gap-1"
                    >
                      <p> {pharmacy?.isUploadedDocument !== false && <Assets.DocumentUpload />}</p>
                      <p
                        className="flex items-center text-sm truncate"
                        title={pharmacy.pharmacyName}
                        onClick={(e) => {
                          if (disabled) return;
                          e.stopPropagation();
                          setSelectedHospitalIndex?.(index);
                          setAddCustomerTriggerSource?.("HOSPITAL_LINKED_PHARMACY");
                          if (!pharmacy?.isProcessed) {
                            setAddCustomerModalType("Pharmacy");
                            setAddModalOpen(true);
                            dispatch(setMappingDraftId(Number(hospital?.hospitalId)));
                          } else {
                            setAddCustomerModalType("Pharmacy");
                            setCustomerOpen(
                              pharmacy?.pharmacyId ?? "",
                              pharmacy?.isNew ?? true,
                              pharmacy?.isUploadedDocument !== false ? "details" : "upload",
                              hospital?.hospitalName
                            );
                            setCustomerMapping({ name: hospital?.hospitalName });
                          }
                        }}
                      >
                        {pharmacy.pharmacyName}
                      </p>
                      <button
                        disabled={disabled}
                        onClick={() => {
                          if (!pharmacy?.isProcessed && pharmacy?.pharmacyId) {
                            dispatch(
                              setRemoveDraftMappingModel({
                                show: true,
                                ids: [Number(pharmacy?.pharmacyId)],
                                name: "pharmacy",
                                subName: hospital.hospitalName,
                              })
                            );
                          } else {
                            removeLine("pharmacy", pharmacy.pharmacyId, hospital.hospitalName);
                            // removeLine("pharmacy", hospital.hospitalId, hospital.hospitalName);
                          }
                        }}
                        className="text-disabledDark cursor-pointer"
                      >
                        <Assets.DarkCloseIcon className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {!disabled && (
                    <p
                      onClick={() => {
                        setSelectedHospitalIndex?.(index); // track which hospital
                        setSelectedHospitalId(hospital.hospitalId);
                        setLinkedPharmacyModal?.(true);
                        setAddCustomerTriggerSource?.("HOSPITAL_LINKED_PHARMACY");
                        setCustomerMapping({ name: hospital?.hospitalName });
                      }}
                      className="text-selectedBorder text-xs cursor-pointer"
                    >
                      + Add Pharmacy
                    </p>
                  )}
                </div>
              ))}
              {!disabled && (
                <p
                  onClick={(e) => {
                    e.stopPropagation(); //  Prevent parent onClick
                    setAddCustomerModalType("Hospital");
                    setCustomerOpen("", true, "upload");
                  }}
                  className="text-selectedBorder text-sm cursor-pointer"
                >
                  + Add New Hospital
                </p>
              )}
            </>
          )}
        </>
      );
    case "Pharmacy":
      return (
        <>
          <div
            className={!hasPharmacy && selectedType != 3 ? "pointer-events-none opacity-50" : ""}
          >
            <div className="relative w-full">
              <input
                type="text"
                readOnly
                disabled={disabled}
                value={
                  pharmaciesCount > 0
                    ? `${pharmaciesCount} Pharmac${pharmaciesCount !== 1 ? "ies" : "y"} Selected`
                    : ""
                }
                onClick={() => {
                  if (hasPharmacy) {
                    setSelectedHospitalIndex?.(-2);
                    setSelectedHospitalId?.(-2);
                  }
                  setModalOpen(true);
                }}
                placeholder="Search pharmacy name/code"
                className="peer w-full rounded-lg border border-border bg-white px-3 py-3 text-sm cursor-pointer focus:outline-none mb-2"
              />

              {/* Floating label only if at least one pharmacy is selected */}
              {pharmaciesCount > 0 && (
                <label className="absolute left-3 -top-2.5 bg-white px-1 text-xs text-muted-foreground transition-all">
                  Pharmacy
                </label>
              )}

              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                <Assets.SelectDown className="w-4 h-4 opacity-50" />
              </span>
            </div>

            {/* Selected pharmacies list */}
            {pharmacies &&
              pharmacies.map((phar: Pharmacy) => (
                <div
                  key={phar?.pharmacyId}
                  className={`flex flex-col gap-1 rounded-lg p-1.5 relative border border-border mb-2 ${phar?.isUploadedDocument
                      ? "bg-gradient-to-r from-[#DAFFF0] to-white"
                      : "bg-gradient-to-r from-[#F5F5F6] to-white"
                    }`}
                >
                  <div className="flex justify-between items-center gap-5 h-full">
                    <div className="flex gap-1">
                      <span
                        className={`flex gap-1 items-center break-all font-medium ${(phar?.isNew || !phar?.isProcessed || phar.isUploadedDocument) && !disabled ? "text-foreground underline cursor-pointer" : "text-disabledDark"}`}
                        onClick={(e) => {
                          if (disabled) return;
                          e.stopPropagation();
                          if (!phar?.isProcessed) {
                            setAddCustomerModalType("Pharmacy");
                            setAddModalOpen(true);
                            dispatch(setMappingDraftId(Number(phar?.pharmacyId)));
                          }
                          setAddCustomerModalType("Pharmacy");
                          setCustomerOpen(
                            phar?.pharmacyId ?? "",
                            phar?.isNew ?? true,
                            phar?.isUploadedDocument ? "details" : "upload"
                          );
                        }}
                      >
                        {phar?.isUploadedDocument && <Assets.DocumentUpload />}

                        {phar?.pharmacyName}
                      </span>
                      {!phar?.isProcessed ? (
                        <span className="text-disabledDark mr-3">(Draft)</span>
                      ) : (
                        ""
                      )}
                    </div>
                    <button
                      disabled={disabled}
                      onClick={() => {
                        if (!phar?.isProcessed && phar?.pharmacyId) {
                          dispatch(
                            setRemoveDraftMappingModel({
                              show: true,
                              ids: [Number(phar?.pharmacyId)],
                              name: "pharmacyIds",
                            })
                          );
                        } else {
                          removeLine("pharmacyIds", phar.pharmacyId);
                        }
                      }}
                      className="text-disabledDark cursor-pointer"
                    >
                      <Assets.DarkCloseIcon className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}

            {/* Add New Pharmacy button */}
            {!disabled && (
              <p
                onClick={(e) => {
                  e.stopPropagation(); // Prevent opening the main modal
                  setAddCustomerModalType("Pharmacy");
                  setCustomerOpen("", true, "upload");
                  setAddCustomerTriggerSource?.("STANDALONE_PHARMACY");
                }}
                className="text-selectedBorder text-sm cursor-pointer mt-2"
              >
                + Add New Pharmacy
              </p>
            )}
          </div>
        </>
      );
    default:
      return null;
  }
};
