"use client"
import { Column, DataTable, Header, PopupModal, SideBarModel } from "@app/components";
import { Assets } from "@app/components/assets";
import Toaster from "@app/components/common/Toaster";
import TableShimmer from "@app/components/shimmers/TableShimmer";
import { Button } from "@app/components/ui/button";
import { useConfigListMutation } from "@app/lib/services/api";
import { ConfigSettingItemSchema } from "@app/lib/services/api/configSettings/apiTypes";
import { useEffect, useMemo, useState } from "react";
import z from "zod";
import { ConfigForm } from "./(components)/configForm";

export default function ConfigSettings() {

  const [form, setForm] = useState<string | undefined>(undefined);
  const [activeModal, setActiveModal] = useState<z.infer<typeof ConfigSettingItemSchema> | null>(null);
  const [configList, configListResponse] = useConfigListMutation();
  const [configListData, setConfigList] = useState<z.infer<typeof ConfigSettingItemSchema>[]>([]);
  const [disableLoader, setDisableLoader] = useState<boolean>(false);

  const isLoading = useMemo(() => {
    return !disableLoader && configListResponse?.isLoading;
  }, [disableLoader, configListResponse])

  const columns: Column<typeof ConfigSettingItemSchema>[] = [
    {
      key: "title",
      label: "Module Name",
      sticky: false,
      render: (_val) => (
        <div>
          <p className="text-sm font-semibold text-[#2B2B2B]">{_val}</p>
        </div>
      ),
    },
    {
      key: "activeSetting",
      label: "Active Settings",
      render: (_val) => (
        <div >
          {_val ? <p className="text-sm font-normal text-[#777777]">{_val} Setting{_val > 1 ? "s" : ""}</p> : <p>-</p>}
        </div>
      ),
    },
    {
      key: "modifiedDate",
      label: "Last Updated",
      render: (_val, row) => {
        const formattedDate = row?.modifiedDate ? new Date(row?.modifiedDate).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }) : "-";

        return (
          <p className="text-sm font-normal text-[#777777]">
            {formattedDate ?? "-"}
          </p>
        )
      },
    },
    {
      key: "action",
      label: "Action",
      render: (_val, row) => (
        <div className="flex gap-1 items-center cursor-pointer" onClick={() => {
          resetModalState();
          setActiveModal(row);
        }}>
          <p className="text-sm font-medium text-[#F7941E]">Manage Setting</p>
          <Assets.CircleWithRight />
        </div>
      ),
    },
  ];

  useEffect(() => {
    configList();
  }, [])

  useEffect(() => {
    if (configListResponse.isSuccess) {
      if (configListResponse?.data?.data?.length) {
        setConfigList(configListResponse?.data?.data)
      }
      setDisableLoader(false);
    } else if (configListResponse.isError) {
      Toaster({
        type: "danger",
        title: "Something went Wrong!",
        description: "Failed to fetch forms. Please try again later.",
        duration: 10000,
      });
      setDisableLoader(false);
    }
  }, [configListResponse])

  const resetModalState = () => {
    setActiveModal(null);
    setForm(undefined);
  };


  return (
    <div >
      <Header
        left={<div className='flex flex-row items-center gap-2'>
          <h1 className="text-xl font-semibold">Config Settings</h1>
        </div>}
        notification={true}
        profile={true}
      />
      <div className="mt-2 p-2.5 bg-[#FFFFFF]">
        <h2 className="text-xl font-semibold mb-2 p-2">Workspace</h2>
        {
          isLoading ? (
            <TableShimmer columns={4} rows={20} />
          ) : (
            <DataTable
              data={configListData}
              columns={columns}
            />
          )
        }
        {activeModal && <ConfigForm moduleName={activeModal?.module ?? ""} title={activeModal?.title}
          onClose={(refeatchData?: boolean) => {
            setActiveModal(null);
            if (refeatchData) {
              setDisableLoader(true);
              configList();
            }
          }} />}
      </div>
    </div>
  );
}