import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, } from "@radix-ui/react-accordion";
import { Assets } from "../assets";
import { Button } from "../ui/button";
import { Column, DataTable } from "./table";

export default function LogProgressionPopup({
  data = {},
}: {
  data?: any;
}) {
  const [parentOpen, setParentOpen] = useState<string | undefined>();
  const [childOpen, setChildOpen] = useState<string | undefined>();
  const [tableChildOpen, setTableChildOpen] = useState<string | undefined>();


function getChangeValue(change: any, value: "new" | "old") {
  const data = value === "new" ? change?.newValue : change?.oldValue;

  if (data === null || data === undefined) return "";

  switch (change.fieldKey) {
    case "divisions":
      return Array.isArray(data)
        ? data.map((d: any) => d.divisionName).join(", ")
        : "";

    case "mapping.doctors":
    case "mapping.pharmacy":
    case "mapping.hospitals":
    case "mapping.groupHospitals":
      return Array.isArray(data)
        ? data.map((d: any) => d.customerName).join(", ")
        : "";

    case "licenceDetails.licence":
      return Array.isArray(data)
        ? data.map((l: any) => `${l.licenceTypeName}: ${l.licenceNo}`).join(", ")
        : "";

    case "suggestedDistributors":
      return Array.isArray(data)
        ? data.map((d: any) => `${d.distributorName} (${d.city})`).join(", ")
        : "";

    default:
      if (Array.isArray(data)) return "";
      return data;
  }
}

  const columns: Column<any>[] = [
    {
      key: "groupName",
      label: "Parameter",
      className: "w-[30%]",
      render: (val, row) => <div className="truncate max-w-[180px] text-[#2B2B2B] text-[14px] text-left  ">{row?.fieldName}</div>,
    },
    {
      key: "Description",
      label: "Description",
      render: (val, row) => <div className="truncate max-w-[180px] text-[#2B2B2B] text-[14px] font-semibold text-left">{row?.value}</div>,
    }
  ];
  const approverColumns: Column<any>[] = [
    {
      key: "Add/ChangedParameter",
      label: "Add/Changed Parameter",
      className: "w-[30%]",
      render: (val, row) => <div className="truncate max-w-[180px] text-[#2B2B2B] text-left  ">{row?.fieldName}</div>,
    },
    {
      key: "OldValue",
      label: "Old Value",
      className: "w-[30%]",
      render: (val, row) => <div className="truncate max-w-[180px] text-md text-[#2B2B2B] font-semibold text-left">{String(getChangeValue(row,"old"))}</div>,
    },
    {
      key: "New Value",
      label: "New Value",
      className: "w-[40%]",
      render: (val, row) => <div className="truncate max-w-[180px] text-md text-[#2B2B2B] font-semibold text-left">
        {String(getChangeValue(row,"new"))}
      </div>,
    }
  ];

  return (
    <>
      {data?.initiation?.length !== 0 &&
        <Accordion
          key={`initiationkey`}
          type="single"
          collapsible
          value={parentOpen}
          onValueChange={(val) => {
            setParentOpen(val);
            if (!val) setChildOpen(undefined);
          }}
          className="space-y-2 pt-4 border-t border-border"
        >
          {/* Parent Accordion */}
          <AccordionItem
            value={`initiation`}
            className="bg-white border border-border mt-4 mx-4 rounded-xl overflow-hidden"
          >
            <AccordionTrigger className="px-4 py-4 w-full">
              <div className="flex justify-between items-center w-full">
                <div className="text-2xl font-bold text-foreground">
                  Initiation
                </div>

                <div className="flex gap-2.5 items-center">
                  <Button className="bg-[#F6F6F6] text-black pointer-events-none">
                    {/* {item?.totalActions} */}
                    Actions
                  </Button>

                  <Assets.downArrorIcon
                    className={`w-4 h-4 fill-black transition-transform duration-300 ${parentOpen === "initiation" ? "rotate-180" : ""
                      }`}
                  />
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="text-sm text-foreground space-y-6 my-5">

              {data?.initiation?.map((item: any, index: number) => {
                return (
                  <Accordion
                    key={`${index}initiation`}
                    type="single"
                    collapsible
                    value={childOpen}
                    onValueChange={(val) => {
                      setChildOpen(val);
                      if (!val) setTableChildOpen(undefined);
                    }}
                    className="space-y-2 pt-4 border-t border-border"
                  >
                    {/* Parent Accordion */}
                    <AccordionItem
                      value={`initiationParent${item?.moduleRecordId}`}
                      className="bg-white border border-border mt-4 mx-4 rounded-xl overflow-hidden"
                    >
                      <AccordionTrigger className="px-4 py-4 w-full">
                        <div className="flex justify-between items-center w-full">
                          <div className="text-2xl font-bold text-foreground">
                            initiation {index + 1}
                          </div>

                          <div className="flex gap-2.5 items-center">
                            <Button className="bg-[#F6F6F6] text-black pointer-events-none">
                              {item?.totalActions} Actions
                            </Button>

                            <Assets.downArrorIcon
                              className={`w-4 h-4 fill-black transition-transform duration-300 ${childOpen === `initiationParent${item?.moduleRecordId}` ? "rotate-180" : ""
                                }`}
                            />
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="text-sm text-foreground space-y-6 my-5">
                        {/* Child Accordion Wrapper */}
                        {item?.approvers
                          ?.filter((childitem: any) => childitem?.status !== "NOT_ASSIGNED")
                          ?.map((childitem: any, idx: number) => {
                            return (
                              <Accordion
                                key={`${idx}initiationchild`}
                                type="single"
                                collapsible
                                value={tableChildOpen}
                                onValueChange={setTableChildOpen}
                              >
                                <AccordionItem
                                  value={`${idx}initiationTablechild`}
                                  className="bg-white border border-border mt-4 mx-4 rounded-xl overflow-hidden"
                                >
                                  <AccordionTrigger className={`px-4 py-4 w-full ${childitem?.approverType !== "INITIATOR" ? "bg-white" : "bg-[#fff6e9]"}`}>
                                    <div className="flex justify-between items-center w-full">
                                      <div className="flex items-center gap-3">
                                        <Assets.modifiedLog />

                                        <div className="text-left">
                                          <p>{childitem?.assignedUserName} ({childitem?.subroleName})</p>
                                          <span className="flex items-center gap-1 text-[#909090]">
                                            <Assets.calenderNew />
                                            {childitem?.actedAt}
                                          </span>
                                        </div>
                                      </div>

                                      <div className="flex gap-2.5 items-center">
                                        <Button className={`${childitem?.approverType !== "INITIATOR" ? "bg-[#e8f5f0] text-[#169560]" : "bg-white border border-black text-black"}   pointer-events-none`}>
                                          {childitem?.stepOrder != 0 ? `Approver ${childitem?.stepOrder}` : "Initiator"}
                                        </Button>

                                        {childitem?.approverType !== "INITIATOR" && (<Button className="bg-[#F6F6F6] text-black pointer-events-none">
                                          {childitem?.changes.length} Actions
                                        </Button>)}

                                        <Assets.downArrorIcon
                                          className={`w-4 h-4 fill-black transition-transform duration-300 ${tableChildOpen === `${idx}initiationTablechild` ? "rotate-180" : ""
                                            }`}
                                        />
                                      </div>
                                    </div>
                                  </AccordionTrigger>

                                  <AccordionContent className="text-sm text-foreground mt-5 px-4 pb-4 max-h-60 overflow-y-scroll">

                                    <DataTable data={(childitem?.changes ?? []).filter((c: any) => c.fieldKey !== "formId")} columns={childitem?.approverType !== "INITIATOR" ? approverColumns : columns} />
                                  </AccordionContent>
                                </AccordionItem>
                              </Accordion>)
                          })}

                      </AccordionContent>
                    </AccordionItem>

                  </Accordion>
                )
              })}

            </AccordionContent>
          </AccordionItem>

        </Accordion>
      }
      {data?.modification?.length !== 0 &&
        <Accordion
          key={`modificationkey`}
          type="single"
          collapsible
          value={parentOpen}
          onValueChange={(val) => {
            setParentOpen(val);
            if (!val) setChildOpen(undefined);
          }}
          className="space-y-2 pt-4 border-t border-border"
        >
          {/* Parent Accordion */}
          <AccordionItem
            value={`modification`}
            className="bg-white border border-border mt-4 mx-4 rounded-xl overflow-hidden"
          >
            <AccordionTrigger className="px-4 py-4 w-full">
              <div className="flex justify-between items-center w-full">
                <div className="text-2xl font-bold text-foreground">
                  modification
                </div>

                <div className="flex gap-2.5 items-center">
                  <Button className="bg-[#F6F6F6] text-black pointer-events-none">
                    {/* {item?.totalActions} */}
                    Actions
                  </Button>

                  <Assets.downArrorIcon
                    className={`w-4 h-4 fill-black transition-transform duration-300 ${parentOpen === "modification" ? "rotate-180" : ""
                      }`}
                  />
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="text-sm text-foreground space-y-6 my-5">

              {data?.modification?.map((item: any, index: number) => {
                return (
                  <Accordion
                    key={`${index}modification`}
                    type="single"
                    collapsible
                    value={childOpen}
                    onValueChange={(val) => {
                      setChildOpen(val);
                      if (!val) setTableChildOpen(undefined);
                    }}
                    className="space-y-2 pt-4 border-t border-border"
                  >
                    {/* Parent Accordion */}
                    <AccordionItem
                      value={`modificationParent${item?.moduleRecordId}`}
                      className="bg-white border border-border mt-4 mx-4 rounded-xl overflow-hidden"
                    >
                      <AccordionTrigger className="px-4 py-4 w-full">
                        <div className="flex justify-between items-center w-full">
                          <div className="text-2xl font-bold text-foreground">
                            modification {index + 1}
                          </div>

                          <div className="flex gap-2.5 items-center">
                            <Button className="bg-[#F6F6F6] text-black pointer-events-none">
                              {item?.totalActions} Actions
                            </Button>

                            <Assets.downArrorIcon
                              className={`w-4 h-4 fill-black transition-transform duration-300 ${childOpen === `modificationParent${item?.moduleRecordId}` ? "rotate-180" : ""
                                }`}
                            />
                          </div>
                        </div>
                      </AccordionTrigger>

                      <AccordionContent className="text-sm text-foreground space-y-6 my-5">
                        {/* Child Accordion Wrapper */}
                        {item?.approvers?.map((childitem: any, idx: number) => {
                          return (
                            <Accordion
                              key={`${idx}modificationchild`}
                              type="single"
                              collapsible
                              value={tableChildOpen}
                              onValueChange={setTableChildOpen}
                            >
                              <AccordionItem
                                value={`${idx}modificationTablechild`}
                                className="bg-white border border-border mt-4 mx-4 rounded-xl overflow-hidden"
                              >
                                <AccordionTrigger className={`px-4 py-4 w-full ${childitem?.approverType !== "INITIATOR" ? "bg-white" : "bg-[#fff6e9]"}`}>
                                  <div className="flex justify-between items-center w-full">
                                    <div className="flex items-center gap-3">
                                      <Assets.modifiedLog />

                                      <div className="text-left">
                                        <p>{childitem?.assignedUserName} ({childitem?.subroleName})</p>
                                        <span className="flex items-center gap-1 text-[#909090]">
                                          <Assets.calenderNew />
                                          {childitem?.actedAt}
                                        </span>
                                      </div>
                                    </div>

                                    <div className="flex gap-2.5 items-center">
                                      <Button className={`${childitem?.approverType !== "INITIATOR" ? "bg-[#e8f5f0] text-[#169560]" : "bg-white border border-black text-black"}   pointer-events-none`}>
                                        {childitem?.stepOrder != 0 ? `Approver ${childitem?.stepOrder}` : "Initiator"}
                                      </Button>

                                      {childitem?.approverType !== "INITIATOR" && (<Button className="bg-[#F6F6F6] text-black pointer-events-none">
                                        {childitem?.changes.length} Actions
                                      </Button>)}

                                      <Assets.downArrorIcon
                                        className={`w-4 h-4 fill-black transition-transform duration-300 ${tableChildOpen === `${idx}modificationTablechild` ? "rotate-180" : ""
                                          }`}
                                      />
                                    </div>
                                  </div>
                                </AccordionTrigger>

                                <AccordionContent className="text-sm text-foreground mt-5 px-4 pb-4 max-h-60 overflow-y-scroll">

                                  <DataTable data={(childitem?.changes ?? []).filter((c: any) => c.fieldKey !== "formId")} columns={childitem?.approverType !== "INITIATOR" ? approverColumns : columns} />
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>)
                        })}

                      </AccordionContent>
                    </AccordionItem>

                  </Accordion>
                )
              })}
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      }

    </>
  );
}