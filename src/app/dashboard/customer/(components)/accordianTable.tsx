import React, { useEffect, useState } from "react";
import { Column, DataTable } from "@app/components";
import { Assets } from "@app/components/assets";
import z from "zod";
import { CustomerDetailsSchema } from "@app/lib/services/api/userManagement/apiTypes";
import { PERMISSIONS, PermissionWrapper } from "@app/lib/middleware";

// //  Define schema
// export const customerListSchema = z.object({
//   id: z.number(),
//   customerName: z.string(),
//   cityName: z.string().nullable(),
//   action: z.any(),
// });

const customerListSchema = z.object({
  id: z.string().optional(),
  customerId: z.string(),
  cityId: z.number(),
  typeId: z.number(),
  stateId: z.number(),
  cityName: z.string(),
  stateName: z.string(),
  categoryId: z.number(),
  customerCode: z.string().nullable(),
  customerName: z.string(),
  subCategoryId: z.number(),
  stationCode: z.string().nullable(),
  isActive: z.boolean(),
  action: z.any(),
  isApproved: z.boolean().optional(),
});

export const customerHierarchySchema = z.object({
  pharmacyData: z.array(customerListSchema).optional(),
  data: CustomerDetailsSchema.optional(),
  setSaveDraf: z.function().args(z.any()).returns(z.void()).optional(),
  accordionTab: z.boolean(),
  setSelectedCustomerDetails: z.function().args(z.number()).returns(z.void()),
  // setSidebarCustomerDetails: z.any(),
  pharmacyDataToggle: z.function().args(z.boolean(), z.number()).returns(z.void()).optional(),
  isInstance: z.boolean(),
  setLinkedSelectCustomerId: z.function().args(z.number()).returns(z.void()),
});

export type CustomerHierarchyProps = z.infer<typeof customerHierarchySchema>;

export const AccordianTable: React.FC<CustomerHierarchyProps> = ({
  data,
  setSaveDraf,
  accordionTab,
  setSelectedCustomerDetails,
  pharmacyData,
  // setSidebarCustomerDetails,
  pharmacyDataToggle,
  isInstance,
  setLinkedSelectCustomerId,
}) => {
  const [safeData, setSafeData] = useState<any[]>([]);
  const [mappingtype, setMappingtype] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"Hospitals" | "Doctors" | "Pharmacies">("Pharmacies");
  const [activeTab2, setActiveTab2] = useState<
    "Linked Hospitals" | "Linked Doctors" | "Linked Pharmacies"
  >("Linked Pharmacies");

  //  Extract tab-based data whenever `data` or `activeTab` changes
  useEffect(() => {
    if (!data?.mapping) {
      setSafeData([]);
      return;
    }

    let tabData: any[] = [];
    if (data?.mapping.groupHospitals?.length === 1) {
      if (activeTab2 == "Linked Hospitals") {
        tabData = data?.mapping.hospitals || [];
        setMappingtype("hospitals");
      } else if (activeTab2 == "Linked Pharmacies") {
        tabData = data?.mapping.pharmacy || [];
        setMappingtype("pharmacy");
      } else if (activeTab2 == "Linked Doctors") {
        tabData = data?.mapping.doctors || [];
        setMappingtype("doctors");
      } else if (data.mapping?.groupHospitals?.length > 0) {
        tabData = data?.mapping.groupHospitals || [];
        setMappingtype("groupHospitals");
      }
    } else {
      if (data.mapping?.hospitals?.length > 0) {
        tabData = data?.mapping.hospitals || [];
        setMappingtype("hospitals");
      } else if (data.mapping?.pharmacy?.length > 0) {
        tabData = data?.mapping.pharmacy || [];
        setMappingtype("pharmacy");
      } else if (data.mapping?.doctors?.length > 0) {
        tabData = data?.mapping.doctors || [];
        setMappingtype("doctors");
      } else if (data.mapping?.groupHospitals?.length > 0) {
        tabData = data?.mapping.groupHospitals || [];
        setMappingtype("groupHospitals");
      }
    }
    setSafeData(tabData);
  }, [data, activeTab, activeTab2]);

  const handleApprove = (customerId: any, object: string, i: number) => {
    updateActiveStatus(customerId, object, i, true);
  };

  const handleReject = (customerId: any, object: string, i: number) => {
    updateActiveStatus(customerId, object, i, false);
  };

  // Reusable function for both approve & reject
  const updateActiveStatus = (customerId: any, object: string, i: number, status: boolean) => {
    // Special pharmacy case
    if (object === "pharmacy") {
      pharmacyDataToggle?.(true, i);
      setSaveDraf?.(true);
      return;
    }

    // Pick correct array based on mappingtype
    const map: Record<string, any[]> = {
      hospitals: data?.mapping.hospitals ?? [],
      pharmacy: data?.mapping.pharmacy ?? [],
      doctors: data?.mapping.doctors ?? [],
      groupHospitals: data?.mapping.groupHospitals ?? [],
    };

    const targetArray = map[mappingtype];
    if (!targetArray) return;

    // Find correct index
    const index = targetArray.findIndex(
      (e: any) => e.customerId == customerId || e.id == customerId
    );

    if (index === -1) return;

    // IMMUTABLE update (correct React state handling)
    const updatedData = {
      ...(data ?? {}),
      mapping: {
        ...(data?.mapping ?? {}),
        [mappingtype]: targetArray.map((item, idx) =>
          idx === index ? { ...item, isApproved: status } : item
        ),
      },
    };

    // setSidebarCustomerDetails(updatedData);
    setSaveDraf?.(updatedData);
  };

  const handleCustomerClick = (id: any) => {
    setLinkedSelectCustomerId(id); // send id to parent
  };

  const columns: Column<typeof customerListSchema>[] = [
    {
      key: "customerName",
      label: "Name & Code",
      sortable: true,
      render: (_val, row) => (
        <div className="text-sm font-normal">
          <div
            className="flex items-center gap-1 underline text-sm cursor-pointer text-foreground"
            // onClick={() => handleCustomerClick(row.id)}
            onClick={() => {
              const id = row.id ?? Number(row.customerId);
              if (!id) return;
              handleCustomerClick(Number(id));
            }}
          >
            {row.customerName}
          </div>
          <div className="text-xs text-disabledDark">{row.customerCode}</div>
        </div>
      ),
    },
    {
      key: "cityName",
      label: "City",
      render: (_val, row) => (
        <div className="text-sm text-disabledDark pr-4">{row.cityName ?? "—"}</div>
      ),
    },
    {
      key: "action",
      label: "Approve / Reject",
      render: (_val, row) => (
        <PermissionWrapper permission={PERMISSIONS.ONBOARDING_LINKAGE_PAGE_CUSTOMER_HIERARCHY_LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY_APPROVE_REJECT}>
          {isInstance ? (
            <>
              {row?.isApproved == null ? (
                <div className="flex items-center gap-2">
                  <button
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-selectedBorder text-primary-foreground text-sm font-bold cursor-pointer"
                    onClick={() => handleApprove(row.customerId ?? row.id, "", 0)}
                  >
                    <Assets.TickIcon />
                    Approve
                  </button>

                  <button
                    className="flex items-center justify-center w-9 h-9 cursor-pointer"
                    onClick={() => handleReject(row.customerId ?? row.id, "", 0)}
                  >
                    <Assets.crossCircle />
                  </button>
                </div>
              ) : row?.isApproved ? (
                "Approved"
              ) : (
                "Rejected"
              )}
            </>
          ) : (
            "-"
          )}
        </PermissionWrapper>
      ),
    },
  ];

  return (
    <>
      <div className="w-full mt-4">
        {accordionTab ? (
          <div className="w-full mt-4">
            {/* Tabs */}
            {true && (
              <div className="flex gap-4 mb-4">
                {["Pharmacies", "Doctors"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as "Pharmacies" | "Doctors")}
                    className={`text-base px-4 cursor-pointer ${activeTab === tab
                      ? "text-selectedBorder font-bold "
                      : "font-normal text-disabledDark"
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            )}

            {/* Table Headings */}
            <div className="grid grid-cols-3 text-sm font-semibold py-2 px-4 text-disabledDark bg-tableHeader">
              <span>Name & Code</span>
              <span>City</span>
              <span>Approve/Reject</span>
            </div>

            {/* Table Rows */}
            {pharmacyData?.map((item, idx) => (
              <div
                key={idx}
                className={`grid grid-cols-3 py-2 px-4 text-sm items-center ${idx !== pharmacyData?.length - 1 ? "border-b border-border" : ""
                  }`}
              >
                <div>
                  <div className="text-foreground underline">{item.customerName}</div>
                  <div className="text-disabledDark">{item.customerCode}</div>
                </div>
                <div className="text-disabledDark">{item.cityName}</div>

                {item.action == "APPROVE" ? (
                  <div className="flex items-center gap-2">
                    <button
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-selectedBorder text-primary-foreground text-sm font-bold cursor-pointer"
                      onClick={() => handleApprove(item, "pharmacy", idx)}
                    >
                      <Assets.TickIcon />
                      Approve
                    </button>

                    <button
                      className="flex items-center justify-center w-9 h-9 cursor-pointer"
                      onClick={() => handleReject(item, "pharmacy", idx)}
                    >
                      <Assets.crossCircle />
                    </button>
                  </div>
                ) : (
                  "-"
                )}
              </div>
            ))}
          </div>
        ) : (
          <div>
            {/* Tabs Section */}
            {data?.mapping?.groupHospitals?.length == 1 ? (
              <div className="flex gap-6 border-b border-border mb-3 text-[16px] font-bold">
                {["Linked Pharmacies", "Linked Doctors", "Linked Hospitals"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab2(tab as any)}
                    className={`text-sm font-bold py-3 px-2 border-b-2 transition-colors ${activeTab2 === tab
                      ? "border-[#F7941E] text-[#F7941E] font-semibold"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mb-2">
                <p className=" text-lg font-bold">
                  Linked{" "}
                  {(data?.mapping?.pharmacy?.length ?? 0) > 0 ? "Pharmacies" : "Hospital/ Doctor"}
                </p>
              </div>
            )}

            {/*  DataTable */}
            {safeData.length > 0 ? (
              <DataTable columns={columns} data={safeData} />
            ) : (
              <div className="text-center text-sm text-muted-foreground py-8">
                No {activeTab.toLowerCase()} found.
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};
