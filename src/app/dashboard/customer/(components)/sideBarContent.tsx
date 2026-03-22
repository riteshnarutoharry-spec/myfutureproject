import { ToggleGroup, ToggleGroupItem } from "@app/components/ui/toggle-group";
import { Download, Eye } from "lucide-react";
import { Column, CustomTabs } from "@app/components";
import { customerLinkageData, divisionData, distributorData } from "../(services)/mockAPIRes";
import { useEffect, useRef, useState } from "react";
import { Assets } from "@app/components/assets";
import CustomerDataTable from "./dataTable";

import { z } from "zod";
import { CustomerDetailsSchemaType } from "@app/lib/services/api/userManagement/apiTypes";
import { downloadFileWithLink } from "@app/lib/utils";
import {
  useCompanyUserListQuery,
  useDownloadFileWithS3LinkApiMutation,
} from "@app/lib/services/api";
import Toaster from "@app/components/common/Toaster";
import { format } from "date-fns";
import { CompanyUser, CompanyUserSchema } from "../(services)/type";
import { ScrollWrapper } from "@app/components/common/ScrollWrappper";
import { PERMISSIONS, PermissionWrapper } from "@app/lib/middleware";

export const licenseSchema = z.object({
  label: z.string(),
  number: z.string(),
  expiry: z.string(),
  file: z.string(),
});

export const customerDetailsSchema = z.object({
  basic: z.object({
    code: z.string(),
    mobile: z.string(),
    email: z.string().email(),
  }),
  address: z.object({
    fullAddress: z.string(),
    pincode: z.string(),
    city: z.string(),
    state: z.string(),
    utilityBillFile: z.string(),
  }),
  licenses: z.array(licenseSchema),
  other: z.object({
    pan: z.string(),
    gst: z.string(),
  }),
  image: z.object({
    filename: z.string(),
  }),
});

export const customerLinkageSchema = z.object({
  name: z.string(),
  code: z.string(),
  category: z.string(),
  linkedPharmacy: z.string(),
  morePharmacies: z.number(),
  showIcon: z.boolean(),
});

export const divisionSchema = z.object({
  name: z.string(),
  code: z.string(),
});

export const fieldSchema = z.object({
  name: z.string(),
  code: z.string(),
  designation: z.string(),
});

export const distributorSchema = z.object({
  name: z.string(),
  code: z.string(),
  location: z.string(),
  contactPerson: z.string(),
  mobile: z.string(),
  email: z.string().email(),
  gst: z.string(),
  status: z.enum(["ACTIVE", "PENDING", "BLOCKED"]),
  isLinked: z.boolean(),
  supplyType: z.string(),
  action: z.boolean().optional(),
});

export const tabSchema = z.object({
  key: z.string(),
  value: z.string(),
});

export type Distributor = z.infer<typeof distributorSchema>;
export type Tab = z.infer<typeof tabSchema>;
export type FieldData = z.infer<typeof fieldSchema>;
export type Division = z.infer<typeof divisionSchema>;
export type CustomerLinkage = z.infer<typeof customerLinkageSchema>;
export type CustomerDetails = z.infer<typeof customerDetailsSchema>;

type CustomerDetailsProps = {
  customerDetails?: CustomerDetailsSchemaType;
};

export const CustomerDetails = ({ customerDetails }: CustomerDetailsProps) => {
  const FileLink = ({ name, fileS3Link }: { name?: string; fileS3Link?: string }) => {
    const [getSignedUrlApi, getSignedUrlRes] = useDownloadFileWithS3LinkApiMutation();

    const handleDownload = async () => {
      if (!fileS3Link) return;
      getSignedUrlApi({ s3FileLink: fileS3Link });
    };

    useEffect(() => {
      if (getSignedUrlRes.isSuccess) {
        const signedUrl = getSignedUrlRes?.data?.data?.signedUrl;
        if (signedUrl) {
          downloadFileWithLink(signedUrl, name);
        }
      } else if (getSignedUrlRes.isError) {
        const msg = (getSignedUrlRes.error as any)?.data?.message || "Something went wrong!";
        Toaster({
          type: "danger",
          title: "",
          description: msg,
          duration: 10000,
        });
      }
    }, [getSignedUrlRes]);

    return (
      <div className="text-disabledDark font-semibold text-sm flex items-start gap-1 break-all">
        <span title={name} className="inline-block max-w-[140px] truncate align-middle">
          {name}
        </span>

        <Download
          className="w-5 h-5 text-selectedBorder cursor-pointer flex-shrink-0"
          onClick={handleDownload}
        />
      </div>
    );
  };

  return (
    <div className="space-y-4 text-foreground px-6 py-3">
      {/* Details */}
      <div className="space-y-3">
        <h3 className="text-base font-bold text-foreground">Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2">
          <div>
            <div className="text-disabled text-sm">Code</div>
            <div className="text-disabledDark font-semibold text-sm">{customerDetails?.id}</div>
          </div>
          <div>
            <div className="text-disabled text-sm">Mobile Number</div>
            <div className="text-disabledDark font-semibold text-sm">
              {customerDetails?.securityDetails.mobile}
            </div>
          </div>
          <div>
            <div className="text-disabled text-sm">Email Address</div>
            <div className="text-disabledDark font-semibold text-sm break-words">
              {customerDetails?.securityDetails.email}
            </div>
          </div>
        </div>
      </div>

      {/* Address Details */}
      <div className="space-y-3 border-t border-disabled/20 pt-4">
        <div className="flex justify-between items-start">
          <h3 className="text-base font-bold text-foreground">Address Details</h3>
          {(() => {
            const addressProofDoc = customerDetails?.docType?.find(
              (doc) => doc.doctypeName === "ADDRESS PROOF"
            );
            return addressProofDoc ? (
              <FileLink name={addressProofDoc.fileName} fileS3Link={addressProofDoc.s3Path} />
            ) : null;
          })()}
        </div>
        <div>
          <div className="text-disabled text-sm">Address</div>
          <div className="text-disabledDark font-semibold text-sm">
            {customerDetails?.generalDetails.address1}, {customerDetails?.generalDetails.address3},{" "}
            {customerDetails?.generalDetails.address2}, {customerDetails?.generalDetails.address4}.
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2">
          <div>
            <div className="text-disabled text-sm">Pincode</div>
            <div className="text-disabledDark font-semibold text-sm">
              {customerDetails?.generalDetails.pincode}
            </div>
          </div>
          <div>
            <div className="text-disabled text-sm">City</div>
            <div className="text-disabledDark font-semibold text-sm">
              {customerDetails?.generalDetails.cityName}
            </div>
          </div>
          <div>
            <div className="text-disabled text-sm">State</div>
            <div className="text-disabledDark font-semibold text-sm">
              {customerDetails?.generalDetails.stateName}
            </div>
          </div>
        </div>
      </div>

      {/* License Details */}
      <div className="space-y-3 border-t border-disabled/20 pt-4">
        <h3 className="text-base font-bold text-foreground">License Details</h3>
        {customerDetails?.licenceDetails.licence.map((license, idx) => {
          const formatted = format(new Date(license.licenceValidUpto), "dd-MM-yyyy HH:mm");

          return (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2 gap-x-2" key={idx}>
              <div>
                <div className="text-disabled text-sm">{license.licenceTypeName}</div>
                <div className="text-disabledDark font-semibold text-sm break-all">
                  {license.licenceNo}
                </div>
              </div>
              <div>
                <div className="text-disabled text-sm">Expiry</div>
                <div className="text-disabledDark font-semibold text-sm">{formatted}</div>
              </div>
              <div>
                <div className="text-disabled text-sm">Uploaded File</div>
                {(() => {
                  const docLink = customerDetails?.docType?.find(
                    (doc) => Number(doc.doctypeId) === Number(license.docTypeId)
                  );
                  return docLink ? (
                    <FileLink name={docLink.fileName} fileS3Link={docLink.s3Path} />
                  ) : null;
                })()}
              </div>
            </div>
          );
        })}
      </div>

      {/* Other Details */}
      <div className="space-y-3 border-t border-disabled/20 pt-4">
        <h3 className="text-base font-bold text-foreground">Other Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-y-2 gap-x-2">
          <div>
            <div className="text-disabled text-sm">PAN</div>
            {(() => {
              const docLink = customerDetails?.docType?.find(
                (doc) => doc.doctypeName === "PAN CARD"
              );
              return docLink ? (
                <FileLink name={docLink.fileName} fileS3Link={docLink.s3Path} />
              ) : null;
            })()}
          </div>
          <div>
            <div className="text-disabled text-sm">GST</div>
            {(() => {
              const docLink = customerDetails?.docType?.find((doc) => doc.doctypeName === "GSTIN");
              return docLink ? (
                <FileLink name={docLink.fileName} fileS3Link={docLink.s3Path} />
              ) : null;
            })()}
          </div>
        </div>
      </div>

      {/* Image */}
      <div className="space-y-2 border-t border-disabled/20 pt-4">
        <h3 className="text-base font-bold text-foreground">Image</h3>
        {(() => {
          const docLink = customerDetails?.docType?.find((doc) =>
            doc.doctypeName?.includes("IMAGE")
          );
          return docLink ? <FileLink name={docLink.fileName} fileS3Link={docLink.s3Path} /> : null;
        })()}
      </div>
    </div>
  );
};

export const linkageCustomerColumns: Column<typeof customerLinkageSchema>[] = [
  {
    key: "name",
    label: "Name & Code",
    className:
      "min-w-[120px] max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-start",
    render: (_val, row) => (
      <div>
        <div className="text-base text-foreground hover:underline cursor-pointer flex items-center gap-1">
          {row.name}
        </div>
        <div className="text-sm text-disabledDark">{row.code}</div>
      </div>
    ),
  },
  {
    key: "category",
    label: "Category",
    className:
      "min-w-[120px] max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-start",
    render: (val) => (
      <div className="flex items-center gap-1">
        <div className="text-sm text-disabledDark max-w-[120px] whitespace-normal break-words [word-break:keep-all]">
          {val}
        </div>
        {(val === "Doctor/Clinic" || val === "Hospitals") && (
          <Eye className="w-4 h-4 text-selectedBorder shrink-0" />
        )}
      </div>
    ),
  },
  {
    key: "linkedPharmacy",
    label: "Linked Pharmacies",
    className:
      "min-w-[120px] max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-start",
    render: (val, row) => (
      <div className="flex items-center gap-1">
        <div className="text-sm text-disabledDark max-w-[120px] whitespace-normal break-words [word-break:keep-all]">
          {val}
        </div>
        {row.morePharmacies > 0 && (
          <span className="text-selectedBorder font-medium cursor-pointer">
            +{row.morePharmacies}
          </span>
        )}
      </div>
    ),
  },
];

export const linkageDistributorColumns: Column<typeof distributorSchema>[] = [
  {
    key: "name",
    label: "Name, Code & City",
    render: (_val, row) => (
      <div className="text-sm font-medium">
        <div className="text-sm text-foreground">{row.name}</div>
        <div className="text-xs text-disabledDark">
          {row.code} <span className="mx-1">|</span> {row.location}
        </div>
      </div>
    ),
  },
  {
    key: "supplyType",
    label: "Supply type",
    render: (val) => (
      <div className="flex item-start text-sm text-disabledDark gap-1">
        {val}
        <Assets.ChevronDown className="w-4 h-4 text-disabledDark" />
      </div>
    ),
  },
  {
    key: "action",
    label: "Action",
    render: (_val, row) => (
      <PermissionWrapper
        permission={PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_ALL_DISTRIBUTOR_ADD}
      >
        <button
          className="text-selectedBorder font-semibold text-sm cursor-pointer"
          onClick={() => {}}
        >
          + Add
        </button>
      </PermissionWrapper>
    ),
  },
];

export const linkageDivisionColumns: Column<typeof divisionSchema>[] = [
  {
    key: "name",
    label: "Name",
    render: (_val, row) => <div className="text-base text-foreground">{row.name}</div>,
  },
  {
    key: "code",
    label: "Code",
    render: (_val, row) => <div className="text-sm text-disabledDark">{row.code}</div>,
  },
];

export const linkagefeildColumns: Column<typeof CompanyUserSchema>[] = [
  {
    key: "userName",
    label: "Name",
    className:
      "min-w-[120px] max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-start",
    render: (_val, row) => (
      <div className="text-sm text-foreground">
        <p className="text-[14px] text-[#2B2B2B] pb-1 break-words whitespace-normal">
          {row.userName}
        </p>
        <p className="text-[12px] text-[#777777]">{row.userCode}</p>
      </div>
    ),
  },
  {
    key: "divisionId",
    label: "Division",
    className:
      "min-w-[120px] max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-start",
    render: (val, row) => (
      <div className="text-disabledDark">
        {row.divisions.length && (
          <>
            <p className="text-[14px] text-[#2B2B2B] pb-1">{row.divisions[0].divisionName}</p>
            <p className="text-[12px] text-[#777777]">{row.divisions[0].divisionCode}</p>
          </>
        )}
      </div>
    ),
  },
  {
    key: "designation",
    label: "Designation",
    className:
      "min-w-[120px] max-w-[120px] overflow-hidden text-ellipsis whitespace-nowrap text-start",
    render: (val, row) => (
      <>
        <p className="text-[14px] text-[#2B2B2B] pb-1">{row?.designation}</p>
        <p className="text-[12px] text-[#777777]">{row?.cityName || "-"}</p>
      </>
    ),
  },
];

export const LinkageTable = () => {
  const [selectedTab, setSelectedTab] = useState("distributor");
  const [selectedDistTab, setSelectedDistTab] = useState("Preferred Distributors");

  const onTabChange = (val: string) => {
    setSelectedDistTab(val);
  };

  const distTabs: Tab[] = [
    {
      key: "Preferred Distributors",
      value: "Preferred Distributors",
    },
    {
      key: "All Distributors",
      value: "All Distributors",
    },
  ];

  const [fieldpage, setFieldPage] = useState<number>(1);
  const [fieldhasMore, setFieldHasMore] = useState(true);

  const { data, error, isLoading } = useCompanyUserListQuery({
    page: fieldpage,
    limit: 20,
  });

  const [fieldData, setFieldData] = useState<CompanyUser[]>([]);

  useEffect(() => {
    if (data?.data?.companyUsers) {
      const newCompanyusers = data.data.companyUsers;

      if (fieldpage === 1) {
        setFieldData(newCompanyusers);
      } else {
        setFieldData((prev) => [...prev, ...newCompanyusers]);
      }
      if (newCompanyusers.length === 0) {
        setFieldHasMore(false);
      }
    }
  }, [data]);

  const scrollRef = useRef<{ scrollToTop: () => void }>(null);

  const fetchMore = () => {
    if (selectedTab === "field") {
      if (fieldhasMore && !isLoading) {
        setFieldPage((e) => e + 1);
      }
    }
  };
  return (
    // <div className="overflow-auto text-foreground px-6 py-3">
    <ScrollWrapper
      className="overflow-auto text-foreground"
      onScrollEnd={fetchMore}
      ref={scrollRef}
    >
      <div className="mb-3 overflow-x-auto hide-scrollbar sticky top-0 z-100 bg-white ml-5 mr-5 mt-4">
        <ToggleGroup
          type="single"
          value={selectedTab}
          onValueChange={(val) => val && setSelectedTab(val)}
          className="flex gap-2 min-w-max px-1"
        >
          <ToggleGroupItem
            value="distributor"
            className="flex items-center gap-1 px-2 py-4 mx-0 rounded-[8px] border text-base data-[state=off]:text-disabledDark data-[state=on]:font-bold data-[state=on]:text-foreground"
          >
            <Assets.DistibutorIcon className="w-4 h-4" /> Distributors
          </ToggleGroupItem>

          <ToggleGroupItem
            value="division"
            className="flex items-center gap-1 px-2 py-4 mx-0 rounded-[8px] border text-base data-[state=off]:text-disabledDark data-[state=on]:font-bold data-[state=on]:text-foreground"
          >
            <Assets.DivisionIcon className="w-4 h-4" /> Divisions
          </ToggleGroupItem>

          <ToggleGroupItem
            value="field"
            className="flex items-center gap-1 px-2 py-4 mx-0 rounded-[8px] border text-base data-[state=off]:text-disabledDark data-[state=on]:font-bold data-[state=on]:text-foreground"
          >
            <Assets.FeildIcon className="w-4 h-4" /> Field
          </ToggleGroupItem>

          <ToggleGroupItem
            value="customer"
            className="flex items-center gap-1 px-2 py-4 mx-0 rounded-[8px] border text-base data-[state=off]:text-disabledDark data-[state=on]:font-bold data-[state=on]:text-foreground whitespace-nowrap"
          >
            <Assets.HospitalIcon className="w-4 h-4" /> Customer Hierarchy
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="px-6">
        {/* <div className="text-lg font-semibold mb-2 capitalize">{selectedTab} View</div> */}
        {selectedTab === "customer" && (
          <div className="-mx-6 py-3">
            <CustomerDataTable
              columns={linkageCustomerColumns}
              data={customerLinkageData}
              disableRowStripe={false}
              sidebarTable={true}
            />
          </div>
        )}
        {selectedTab === "field" && (
          <div className="-mx-6 py-3">
            <CustomerDataTable
              columns={linkagefeildColumns}
              data={fieldData}
              disableRowStripe={false}
              sidebarTable={true}
            />
          </div>
        )}

        {selectedTab === "division" && (
          <div className="-mx-6 py-3">
            <CustomerDataTable
              columns={linkageDivisionColumns}
              data={divisionData}
              disableRowStripe={false}
              sidebarTable={true}
            />
          </div>
        )}

        {selectedTab === "distributor" && (
          <>
            <CustomTabs
              tabs={distTabs}
              selectedTab={selectedDistTab}
              onTabChange={onTabChange}
              border={false}
            />

            {/* All Distributors Table */}
            {selectedDistTab === "All Distributors" && (
              <PermissionWrapper
                fallback
                permission={
                  PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_ALL_DISTRIBUTOR_PAGE_VIEW
                }
              >
                <div className="-mx-6 py-3">
                  <CustomerDataTable
                    columns={linkageDistributorColumns}
                    data={distributorData}
                    disableRowStripe={false}
                    sidebarTable={true}
                  />
                </div>
              </PermissionWrapper>
            )}

            {/* Preferred Distributors Card View */}
            {selectedDistTab === "Preferred Distributors" && (
              <PermissionWrapper
                fallback
                permission={
                  PERMISSIONS.ONBOARDING_LINKAGE_PAGE_DISTRIBUTOR_PREFERRED_DISTRIBUTOR_PAGE_VIEW
                }
              >
                <div className="bg-tableHeader rounded-2xl py-3 overflow-hidden mt-3">
                  {distributorData.map((distributor, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center px-4 py-3 border-b last:border-b-0"
                    >
                      {/* LEFT SECTION */}
                      <div>
                        <div className="text-base text-foreground cursor-pointer hover:underline">
                          {distributor.name}
                        </div>
                        <div className="text-sm text-disabledDark">
                          {distributor.code} <span className="mx-1">|</span> {distributor.location}
                        </div>
                      </div>

                      {/* RIGHT SECTION */}
                      <div className="flex items-center gap-4">
                        <button className="text-selectedBorder text-sm font-semibold">
                          Change
                        </button>
                        <Assets.Delete2 className="text-muted-foreground cursor-pointer" />
                      </div>
                    </div>
                  ))}
                </div>
              </PermissionWrapper>
            )}
          </>
        )}

        {/* {selectedTab === "customer" && (
                <div className="flex justify-between items-center gap-4 mt-4">
                    <button className="w-full py-2 border border-[#f7941d] text-[#f7941d] font-semibold rounded-full">
                        Cancel
                    </button>
                    <button className="w-full py-2 bg-[#f7941d] text-white font-semibold rounded-full">
                        Block
                    </button>
                </div>
            )} */}
      </div>
    </ScrollWrapper>
    // </div>
  );
};
