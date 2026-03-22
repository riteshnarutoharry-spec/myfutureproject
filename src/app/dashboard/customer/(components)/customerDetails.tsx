import { Assets } from "@app/components/assets";
import { AppRadioGroup, Spinner } from "@app/components/common";
import { useState, useEffect } from "react";
import Toaster from "@app/components/common/Toaster";
import { useCustomerGroupQuery, useDownloadFileWithS3LinkApiMutation } from "@app/lib/services/api";
import DocumentViewer from "@app/components/common/modals/documentViewer";
import { downloadFileWithLink } from "@app/lib/utils";
import { CommentsSection } from "./Comments";
import { Popover, PopoverContent, PopoverTrigger } from "@radix-ui/react-popover";
import { motion } from "motion/react";
import { useGetBulkCommentsMutation } from "@app/lib/services/api/approval";
import { format, parseISO } from "date-fns";
import { PERMISSIONS, PermissionWrapper } from "@app/lib/middleware";
import { Button } from "@app/components/ui/button";
import { isAllApprovedChecked } from "../formatData";
import { WORKFLOWAPPROVERTYPE, WORKFLOWSTATUS } from "@app/lib/ENUM";
import { SimpleTooltip } from "@app/components/ui/simpleTooltip";

interface CustomerDetailsProps {
  saveDraft?: (data: any, action?: string, close?: boolean) => void;
  sidebarCustomerDetails?: any;
  selectedCustomerId?: string | number | null;
  mappedDraftData?: any;
  isChild?: boolean;
  handleAction?: (action: string) => void;
  instance?: any;
  showComments?: boolean;
  changeGroup?: boolean;
  isApproved: any;
}

const CustomerDetails = ({
  sidebarCustomerDetails,
  instance,
  mappedDraftData,
  saveDraft,
  selectedCustomerId,
  isChild,
  handleAction,
  showComments = true,
  changeGroup = true,
  isApproved,
}: CustomerDetailsProps) => {
  const handlePrviewClick = (docLink: any) => {
    if (!docLink) {
      Toaster({
        type: "danger",
        title: "",
        description: "Document not found!",
        duration: 10000,
      });
      return;
    }
    const fileUrl = docLink?.s3Path || "";
    setPreviewFileName(docLink?.fileName || "");
    getSignedUrlApi({ s3FileLink: fileUrl });
  };
  const FileLink = ({ name, fileS3Link }: { name?: string; fileS3Link?: string }) => {
    const [getSignedUrlApi, getSignedUrlRes] = useDownloadFileWithS3LinkApiMutation();
    const [isDownloading, setIsDownloading] = useState(false);

    const handleDownload = async () => {
      if (!fileS3Link) return;
      setIsDownloading(true);
      getSignedUrlApi({ s3FileLink: fileS3Link });
    };

    useEffect(() => {
      if (getSignedUrlRes.isSuccess) {
        const signedUrl = getSignedUrlRes?.data?.data?.signedUrl;
        if (signedUrl) {
          downloadFileWithLink(signedUrl, name);
          setIsDownloading(false);
          Toaster({
            type: "success",
            title: "",
            description: "Download Successfully",
            duration: 3000,
          });
        }
      } else if (getSignedUrlRes.isError) {
        const msg = (getSignedUrlRes.error as any)?.data?.message || "Something went wrong!";
        Toaster({
          type: "danger",
          title: "",
          description: msg,
          duration: 10000,
        });
        setIsDownloading(false);
      }
    }, [getSignedUrlRes]);

    return (
      <PermissionWrapper permission={PERMISSIONS.ONBOARDING_DETAILS_PAGE_VIEW_DOWNLOAD_DOCUMENTS}>
        <div className="text-disabledDark font-semibold text-sm flex items-start gap-1 break-all cursor-pointer">
          |
          <div className="ml-1">
            {isDownloading ? (
              <Spinner color="orange" />
            ) : (
              <Assets.downloadOrange onClick={handleDownload} />
            )}
          </div>
        </div>
      </PermissionWrapper>
    );
  };

  const updateCustomerGroup = async () => {
    try {
      if (customerGroup) {
        const dataChanges = { ...mappedDraftData, customerGroupId: parseInt(customerGroup) };
        saveDraft?.(dataChanges, "customerGroup");
        setShowRadioGroup(false);
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const CustomerGroup = useCustomerGroupQuery();

  const [GROUP_OPTIONS, setGROUP_OPTIONS] = useState<any>([]);

  useEffect(() => {
    setcommentsDatas([]);

    if (CustomerGroup?.data) {
      const groupOptions = CustomerGroup?.data?.data?.map((group: any, index: number) => ({
        id: group?.customerGroupId,
        label: group?.customerGroupName,
        value: group?.customerGroupCode,
        disabled: sidebarCustomerDetails?.typeId != 2,
      }));
      setGROUP_OPTIONS(groupOptions);
    }
  }, [CustomerGroup, selectedCustomerId, sidebarCustomerDetails?.typeId]);
  const [showRadioGroup, setShowRadioGroup] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [previewFileName, setPreviewFileName] = useState("");
  const [customerGroup, setCustomerGroup] = useState<any>(mappedDraftData?.customerGroupId);
  const [selectedDoc, setSelectedDoc] = useState<{ url: string; name: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);

  //check is instance exist

  const instanceId = sidebarCustomerDetails?.worfkFlowInstace?.instanceId;

  const [getSignedUrlApi, getSignedUrlRes] = useDownloadFileWithS3LinkApiMutation();

  const [getBulkCommentsAPI, getBulkCommentsRes] = useGetBulkCommentsMutation();

  const [commentsDatas, setcommentsDatas] = useState<any>([]);

  useEffect(() => {
    setcommentsDatas(convertWorkflowToComments(getBulkCommentsRes?.data));
  }, [getBulkCommentsRes]);

  function convertWorkflowToComments(apiResponse: any) {
    if (!apiResponse) return [];

    const instances = Array.isArray(apiResponse?.data) ? apiResponse?.data : [apiResponse?.data];

    return instances.map((inst: any) => {
      const approvers = inst?.approvers || [];

      // convert approvers to comment objects
      const convertedApprovers = approvers.map((approver: any) => ({
        title: approver?.levelName ?? (approver?.stepOrder === 0 ? "MR" : "User"),
        text: approver?.comments || "",
        author: approver?.userName || approver?.actorName || "",
        date: approver?.actedAt ? format(parseISO(approver.actedAt), "d MMMM yyyy  hh:mm a") : "",
      }));

      return {
        instanceId: inst?.instanceId || "",
        workflowStatus: inst?.workflowStatus || "",
        approvers: convertedApprovers,
      };
    });
  }

  useEffect(() => {
    if (getSignedUrlRes.isSuccess) {
      const signedUrl = getSignedUrlRes?.data?.data?.signedUrl;
      if (signedUrl) {
        setSelectedDoc({
          url: signedUrl,
          name: previewFileName,
        });
        setOpen(true);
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

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const stageId = sidebarCustomerDetails?.stgCustomerId
    ? [Number(sidebarCustomerDetails?.stgCustomerId)]
    : (sidebarCustomerDetails?.stageId?.map(Number) ?? []);
  const [isDisabled, setIsDisabled] = useState(false);

  useEffect(() => {
    if (sidebarCustomerDetails) {
      const isMappingdone = isAllApprovedChecked(sidebarCustomerDetails?.mapping);
      if (instance?.stepInstances?.[0]?.approverType !== "ROLE") {
        setIsDisabled(!isMappingdone);
      } else {
        if (mappedDraftData) {
          setIsDisabled(
            !isMappingdone ||
              !mappedDraftData?.divisions?.length ||
              !mappedDraftData?.distributors?.filter((e: any) => e?.isActive == true)?.length
          );
        }
      }
    }
  }, [sidebarCustomerDetails, mappedDraftData]);

  const childAction = (isApproved: boolean) => {
    saveDraft?.(
      {
        ...mappedDraftData,
        isApproved,
      },
      "mapping",
      true
    );
  };

  return (
    <div className="h-auto flex flex-col overflow-hidden h-full">
      <div className="flex-1000 overflow-auto px-6 py-3 pb-4">
        {/* SDS | SAP &  Mobile | Email */}
        <div className="mb-4">
          <h2 className="text-base font-bold text-foreground pb-1 ">Details</h2>
          <div className="grid grid-cols-3 font-bold text-sm mt-2 text-disabledDark">
            <span>SDS | SAP</span>
            <span>Mobile Number</span>
            <span>Email Address</span>
          </div>
          <div className="grid grid-cols-3 text-sm mt-1 text-disabledDark">
            <span>
              {sidebarCustomerDetails?.customerCode} |{" "}
              {sidebarCustomerDetails?.sapCode ? sidebarCustomerDetails?.sapCode : "--"}
            </span>
            <span>{sidebarCustomerDetails?.securityDetails?.mobile}</span>
            {/* <span>{sidebarCustomerDetails?.securityDetails?.email}</span> */}
            <span className="block whitespace-normal break-words max-w-[200px]">
              {sidebarCustomerDetails?.securityDetails?.email}
            </span>
          </div>
        </div>
        <div className="mb-6">
          <h2 className="text-base font-bold text-foreground pb-2">Address Details</h2>
          <p className="text-sm font-bold text-disabledDark">Address</p>
          <p className="mt-1 text-sm text-disabledDark">
            {sidebarCustomerDetails?.generalDetails?.address1}
            {sidebarCustomerDetails?.generalDetails?.address2 && <>{", "}</>}
            {sidebarCustomerDetails?.generalDetails?.address2}
            {sidebarCustomerDetails?.generalDetails?.address3 && <>{", "}</>}
            {sidebarCustomerDetails?.generalDetails?.address3}
            {sidebarCustomerDetails?.generalDetails?.address4 && <>{", "}</>}
            {sidebarCustomerDetails?.generalDetails?.address4}
          </p>
          <div className="grid grid-cols-3 text-sm font-semibold mt-3 text-disabledDark">
            <span>Pincode</span>
            <span>City</span>
            <span>State</span>
          </div>
          <div className="grid grid-cols-3 text-sm mt-1 text-disabledDark">
            <span>{sidebarCustomerDetails?.generalDetails?.pincode}</span>
            <span>{sidebarCustomerDetails?.generalDetails?.cityName}</span>
            <span>{sidebarCustomerDetails?.generalDetails?.stateName}</span>
          </div>
        </div>

        <div className="mb-6">
          <div className="grid grid-cols-2 gap-6 text-disabledDark">
            {/* LEFT — CLINIC IMAGE */}
            <div>
              <h3 className="text-sm font-semibold mb-2">
                {sidebarCustomerDetails?.typeId === 1
                  ? "Pharmacy "
                  : sidebarCustomerDetails?.typeId === 3
                    ? "Clinic "
                    : ""}
                Image
              </h3>

              {(() => {
                const doc = sidebarCustomerDetails?.docType?.find(
                  (doc: any) => (doc?.doctypeId ?? doc?.docTypeId) == "1"
                );

                const fileName = doc?.fileName;

                return (
                  <div className="flex items-center gap-2">
                    {/* NAME */}
                    <span className="text-sm max-w-[130px] overflow-hidden text-ellipsis whitespace-nowrap">
                      {fileName}
                    </span>

                    {/* ICON + DOWNLOAD */}
                    {doc ? (
                      <div className=" flex items-center gap-2 cursor-pointer">
                        <Assets.eyeIcon onClick={() => handlePrviewClick(doc)} />
                        <FileLink name={doc.fileName} fileS3Link={doc.s3Path} />
                      </div>
                    ) : (
                      <>
                        <span>-</span>|<span>-</span>
                      </>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* RIGHT — ADDRESS PROOF */}
            {sidebarCustomerDetails?.typeId === 3 && (
              <div>
                <h3 className="text-sm font-semibold mb-2">Address Image</h3>

                {(() => {
                  const doc = sidebarCustomerDetails?.docType?.find(
                    (doc: any) => (doc?.doctypeId ?? doc?.docTypeId) == "11"
                  );

                  const fileName = doc?.fileName;

                  return (
                    <div className="flex items-center gap-2">
                      {/* NAME */}
                      <span className="text-sm max-w-[130px] overflow-hidden text-ellipsis whitespace-nowrap mt-1">
                        {fileName}
                      </span>

                      {}
                      {doc ? (
                        <div className="flex items-center gap-2 cursor-pointer">
                          <Assets.eyeIcon onClick={() => handlePrviewClick(doc)} />
                          <FileLink name={doc.fileName} fileS3Link={doc.s3Path} />
                        </div>
                      ) : (
                        <>
                          <span>-</span>|<span>-</span>
                        </>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
        {selectedDoc && (
          <DocumentViewer
            open={open}
            onClose={() => setOpen(false)}
            fileUrl={selectedDoc.url}
            fileName={selectedDoc.name}
            sideViewContent={true}
          />
        )}
        {/* License Details */}
        <div className="mb-6">
          <h2 className="text-base font-bold text-foreground pb-2">License Details</h2>

          {(() => {
            const selectedType = sidebarCustomerDetails?.typeId;
            const selectedCategory = sidebarCustomerDetails?.categoryId;

            // Dynamic rule generator -----------------------------------------
            let rules: Array<{ label: string; name: string; dateLabel: string; nin?: boolean }> =
              [];

            // Type 1 / Category 1
            if (selectedType === 1 && selectedCategory === 1) {
              rules = [
                { label: "20 - Drug License Number", name: "3", dateLabel: "Expiry" },
                { label: "21 - Drug License Number", name: "5", dateLabel: "Expiry" },
              ];
            }

            // Type 1 / Category 2
            if (selectedType === 1 && selectedCategory === 2) {
              rules = [
                { label: "20B - Drug License Number", name: "4", dateLabel: "Expiry" },
                { label: "21B - Drug License Number", name: "6", dateLabel: "Expiry" },
              ];
            }

            // Type 1 / Category 3
            if (selectedType === 1 && selectedCategory === 3) {
              rules = [
                { label: "20 - Drug License Number", name: "3", dateLabel: "Expiry" },
                { label: "21 - Drug License Number", name: "5", dateLabel: "Expiry" },
                { label: "20B - Drug License Number", name: "4", dateLabel: "Expiry" },
                { label: "21B - Drug License Number", name: "6", dateLabel: "Expiry" },
              ];
            }

            // Type 2 / Category 4
            if (selectedType === 2 && selectedCategory === 4) {
              rules = [{ label: "Registration Number", name: "8", dateLabel: "Registration Date" }];
            }

            // Type 2 / Category 5
            if (selectedType === 2 && selectedCategory === 5) {
              rules = [
                { label: "Hospital Code", name: "8", dateLabel: "Legal Start Date.", nin: true },
              ];
            }

            // Type 3
            if (selectedType === 3) {
              rules = [
                {
                  label: "Clinic Registration Number",
                  name: "8",
                  dateLabel: "Expiry Date",
                },
                {
                  label: "MCI Registration Number",
                  name: "10",
                  dateLabel: "Expiry Date",
                },
              ];
            }

            // Render UI -------------------------------------------------------
            return (
              <div className="flex flex-col gap-4">
                {rules.map((rule, index) => {
                  const licence = sidebarCustomerDetails?.licenceDetails?.licence?.find(
                    (l: any) => l?.docTypeId == rule.name
                  );

                  // Doc lookup
                  const doc = sidebarCustomerDetails?.docType?.find((d: any) => {
                    return (d.doctypeId ?? d.docTypeId) == licence?.docTypeId;
                  });
                  //  NEW → if BOTH doc & licence are missing → show "-"
                  const licenceNoToShow = rule?.nin
                    ? licence?.hospitalCode || "-"
                    : licence?.licenceNo || "-";
                  const expiryToShow = licence?.licenceValidUpto
                    ? new Date(licence.licenceValidUpto).toLocaleDateString("en-GB", {
                        timeZone: "UTC",
                      })
                    : "-";
                  const regDateToShow = sidebarCustomerDetails?.licenceDetails?.registrationDate
                    ? new Date(
                        sidebarCustomerDetails?.licenceDetails?.registrationDate
                      ).toLocaleDateString("en-GB", { timeZone: "UTC" })
                    : "-";
                  const getDate = () => {
                    if (selectedType === 2) {
                      return regDateToShow;
                    } else {
                      return expiryToShow;
                    }
                  };

                  return (
                    <div key={index}>
                      <div>
                        {/* Header */}
                        <div className="grid grid-cols-2 text-sm font-bold text-disabledDark">
                          <span>{rule.label}</span>
                          <span>{rule.dateLabel}</span>
                        </div>

                        {/* Values */}
                        <div className="grid grid-cols-2 text-sm mt-1 text-disabledDark">
                          {/* LICENCE NO + icons */}
                          <div className="flex items-center gap-2">
                            <SimpleTooltip
                              enableTooltip={licenceNoToShow.length > 20}
                              content={licenceNoToShow}
                            >
                              <span className="border-disabledDark">
                                {licenceNoToShow.length > 20
                                  ? `${licenceNoToShow.slice(0, 20)}...`
                                  : licenceNoToShow}
                              </span>
                            </SimpleTooltip>

                            {/* Icons ONLY if doc exists */}
                            {doc && (
                              <div className="flex items-center gap-2 cursor-pointer">
                                <Assets.eyeIcon onClick={() => handlePrviewClick(doc)} />
                                <FileLink name={doc.fileName} fileS3Link={doc.s3Path} />
                              </div>
                            )}
                          </div>

                          {/* EXPIRY */}
                          <span>{getDate()}</span>
                        </div>
                      </div>
                      {rule.nin && (
                        <div className="mt-5">
                          <div className="grid grid-cols-2 text-sm font-bold text-disabledDark">
                            <span>NIN (National Identification Number)</span>
                          </div>
                          <div className="grid grid-cols-2 text-sm mt-1 text-disabledDark">
                            <span>{licence?.licenceNo}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* Security Details */}
        <div className="mb-6">
          <h2 className="text-base font-bold pb-2 text-foreground">Security Details</h2>

          <div className="grid grid-cols-2 text-sm font-bold text-disabledDark">
            <span>GST</span>
            <span>PAN</span>
          </div>

          <div className="grid grid-cols-2 text-sm mt-1 text-disabledDark">
            {/* GST */}
            <div className="flex items-center gap-2">
              {(() => {
                const gst = sidebarCustomerDetails?.securityDetails?.gstNumber || "-";
                const doc = sidebarCustomerDetails?.docType?.find(
                  (doc: any) => (doc?.doctypeId ?? doc?.docTypeId) == "2"
                );

                return (
                  <>
                    <span>{gst}</span>

                    {/* Icons OR "-" */}
                    {doc ? (
                      <div className="flex items-center gap-2 cursor-pointer">
                        <Assets.eyeIcon onClick={() => handlePrviewClick(doc)} />
                        <FileLink name={doc.fileName} fileS3Link={doc.s3Path} />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span>-</span> | <span>-</span>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* PAN */}
            <div className="flex items-center gap-2">
              {(() => {
                const pan = sidebarCustomerDetails?.securityDetails?.panNumber || "-";
                const doc = sidebarCustomerDetails?.docType?.find(
                  (doc: any) => (doc?.doctypeId ?? doc?.docTypeId) == "7"
                );

                return (
                  <>
                    <span>{pan}</span>

                    {/* Icons OR "-" */}
                    {doc ? (
                      <div className="flex items-center gap-2 cursor-pointer">
                        <Assets.eyeIcon onClick={() => handlePrviewClick(doc)} />
                        <FileLink name={doc.fileName} fileS3Link={doc.s3Path} />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span>-</span> | <span>-</span>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </div>
        {/* Customer Group */}

        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-base font-bold pb-2 text-foreground">Customer Group</h2>

            {!showRadioGroup ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-disabledDark">
                  {GROUP_OPTIONS.find(
                    (e: any) =>
                      e.id ===
                      (mappedDraftData?.customerGroupId || sidebarCustomerDetails?.customerGroupId)
                  )?.label ?? "-"}
                </span>

                {changeGroup && (
                  <PermissionWrapper
                    permission={PERMISSIONS.ONBOARDING_DETAILS_PAGE_CHANGE_CUSTOMER_GROUP}
                  >
                    <button
                      type="button"
                      className="flex items-center gap-1 px-2 py-1 border border-selectedBorder rounded-[6px] text-xs text-selectedBorder"
                      onClick={() => setShowRadioGroup(true)}
                    >
                      <Assets.ChangeIcon />
                      Change
                    </button>
                  </PermissionWrapper>
                )}
              </div>
            ) : (
              <div>
                <div className="mb-3">
                  <AppRadioGroup
                    name="customerGroup"
                    options={GROUP_OPTIONS.map((g: any) => ({
                      label: g.label,
                      value: g.id,
                      // disabled: g.disabled,
                    }))}
                    value={
                      mappedDraftData?.customerGroupId || sidebarCustomerDetails?.customerGroupId
                    }
                    onChange={(val) => setCustomerGroup(val)}
                  />
                </div>

                <div className="flex flex-row gap-4">
                  <button
                    type="button"
                    disabled={isUpdating}
                    className="flex items-center gap-1 py-1 border-0 text-base font-bold text-selectedBorder cursor-pointer"
                    onClick={updateCustomerGroup}
                  >
                    {isUpdating ? "Saving..." : "Done"}
                  </button>

                  <button
                    type="button"
                    className="flex items-center gap-1 py-1 border-0 text-base text-foreground cursor-pointer"
                    onClick={() => {
                      setShowRadioGroup(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
          <div>
            <PermissionWrapper permission={PERMISSIONS.ONBOARDING_DETAILS_PAGE_COMMENT}>
              {showComments && (
                <Popover open={commentsOpen} onOpenChange={setCommentsOpen}>
                  {stageId && stageId?.length > 0 && (
                    <PopoverTrigger asChild>
                      <motion.button
                        type="button"
                        aria-label={commentsOpen ? "Close comments" : "Open comments"}
                        className="p-2 rounded-ful flex items-center justify-center overflow-visible"
                        whileHover={{ scale: 1.1 }} // Hover zoom-in
                        whileTap={{ scale: 0.95 }} // Tap feedback
                      >
                        <div>
                          {commentsOpen ? (
                            <motion.div
                              key="open"
                              initial={{ scale: 0.8, opacity: 0 }}
                              animate={{ scale: 1.2, opacity: 1 }}
                              exit={{ scale: 0.8, opacity: 0 }}
                              transition={{ type: "spring", stiffness: 300, damping: 20 }}
                              className="overflow-visible"
                            >
                              <div className="scale-160 mr-4">
                                <Assets.ColoredCrossCircle />
                              </div>
                            </motion.div>
                          ) : (
                            <>
                              <div
                                onClick={() => {
                                  if (stageId && stageId?.length > 0) {
                                    getBulkCommentsAPI({
                                      moduleRecordIds: stageId
                                    });
                                  } else {
                                    Toaster({
                                      type: "danger",
                                      title: "",
                                      description: "Stage Id is missing!",
                                      duration: 10000,
                                    });
                                  }
                                }}
                              >
                                <Assets.CommentsRound />
                              </div>
                            </>
                          )}
                        </div>
                      </motion.button>
                    </PopoverTrigger>
                  )}

                  <PopoverContent
                    align="end"
                    side="top"
                    className="p-0 w-[420px] rounded-2xl shadow-xl bg-white"
                  >
                    {stageId && stageId.length && <CommentsSection comments={commentsDatas} />}
                  </PopoverContent>
                </Popover>
              )}
            </PermissionWrapper>
          </div>
        </div>
      </div>
      <div
        className=" flex-1 bg-primary-foreground py-4 px-4 customerDetailsShadow"
      >
        {isApproved == null ? (
          <Button
            variant="default"
            className="w-full flex-1 text-base font-bold bg-selectedBorder rounded-md text-primary-foreground hover:bg-[#e67c00] py-2"
            onClick={() => handleAction?.("continue")}
          >
            Continue
          </Button>
        ) : (
          <PermissionWrapper permission={PERMISSIONS.ONBOARDING_DETAILS_PAGE_APPROVE_REJECT}>
            {sidebarCustomerDetails?.instance?.stepInstances &&
            sidebarCustomerDetails?.instance?.stepInstances.length &&
            (sidebarCustomerDetails?.instance?.stepInstances[0]?.stepInstanceStatus ==
              WORKFLOWSTATUS.INPROGRESS ||
              sidebarCustomerDetails?.instance?.stepInstances[0]?.stepInstanceStatus ==
                WORKFLOWSTATUS.PENDING) ? (
              <div className="flex gap-4 px-3">
                {sidebarCustomerDetails?.instance?.stepInstances[0]?.approverType !==
                  WORKFLOWAPPROVERTYPE.INITIATOR && (
                  <Button
                    variant="outline"
                    className="flex-1 text-base font-bold text-selectedBorder border border-selectedBorder bg-primary-foreground hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-lg cursor-pointer py-2"
                    onClick={() => handleAction?.("sendback")}
                  >
                    <Assets.SendBack />
                    Send Back
                  </Button>
                )}
                <Button
                  disabled={isDisabled}
                  variant="default"
                  className="flex-1 bg-selectedBorder text-base font-bold border text-primary-foreground hover:bg-[#e67c00] rounded-lg cursor-pointer py-2"
                  onClick={() => handleAction?.("approve")}
                >
                  <Assets.Approve />
                  {sidebarCustomerDetails.instance?.stepInstances[0]?.approverValue !==
                  "DistributionTeam"
                    ? "Approve"
                    : "Verify"}
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 text-base font-bold text-selectedBorder border border-selectedBorder bg-primary-foreground hover:bg-[#f7941e1a] hover:text-selectedBorder rounded-lg cursor-pointer py-2 border border-[#2B2B2B] text-[#2B2B2B]"
                  onClick={() => handleAction?.("reject")}
                >
                  <Assets.Reject />
                  Reject
                </Button>
              </div>
            ) : null}
          </PermissionWrapper>
        )}
      </div>
    </div>
  );
};

export default CustomerDetails;
