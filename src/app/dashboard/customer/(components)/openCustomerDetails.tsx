import { useEffect, useState, useCallback } from "react";
import CustomerLinkage from "./customerLinkage";

interface StackItem {
  customerId: string;
  isStaging: boolean;
  openLabel?: string;
  openReject?: boolean;
  handleChangeProps?: number;
  active: boolean;
  isApproved: any;
  parant?: string;
  childTab?: any;
  updateParant?: any;
}
interface CustomerLinkageProps {
  customerId: string;
  isStaging: boolean;
  handleChangeProps?: number;
  openReject?: boolean;
  openLabel?: string;
  _refrechData?: () => void;
  _onclose?: () => void;
}

const OpenCustomerLinkage = ({
  customerId,
  isStaging,
  handleChangeProps,
  openReject = false,
  openLabel = "Divisions",
  _refrechData,
  _onclose,
}: CustomerLinkageProps) => {
  const [stack, setStack] = useState<StackItem[]>([]);

  const handleOpenChild = useCallback(
    (val: any, customerId: any) => {
      setStack((prev) => {
        const updated = prev.map((e) => ({
          ...e,
          active: false,
          ...(e?.customerId == customerId && { childTab: val }),
        }));
        return [
          ...updated,
          {
            customerId: val?.id,
            isStaging: val?.isNew,
            openLabel,
            active: true,
            isApproved: val?.isApproved,
            parant: customerId,
          },
        ];
      });
    },
    [openLabel]
  );

  const handleClose = useCallback((index: number) => {
    if (index == 0) {
      _onclose?.();
    }
    setStack((prev) => {
      const newStack = prev.slice(0, index);
      return newStack.map((item, i) => ({
        ...item,
        active: i === index - 1,
        ...(i === index - 1 && { childTab: null, updateParant: null }),
      }));
    });
  }, []);

  useEffect(() => {
    if (!customerId) return;

    setStack([
      {
        customerId,
        isStaging,
        openReject,
        openLabel,
        handleChangeProps,
        active: true,
        isApproved: true,
      },
    ]);
  }, [customerId, openReject, isStaging, openLabel, handleChangeProps]);

  const _updateParant = (val: any, index: number, close: boolean) => {
    setStack((prev: any[]) => {
      const updated = prev.map((item, i) => {
        if (i === index - 1) {
          return { ...item, updateParant: val };
        }

        if (i === index) {
          return { ...item, isApproved: val?.isApproved };
        }
        return item;
      });
      return updated;
    });
    if (val?.reFetch) {
      _refrechData?.();
    } else if (close) {
      setTimeout(() => {
        handleClose(index);
        if (index == 0) {
          _refrechData?.();
        }
      }, 100);
    }
  };

  return (
    <>
      {stack.map((item, index) => (
        <div
          key={`${item.customerId}-${index}`}
         className={item.active ? "block" : "hidden"}
        >
          <CustomerLinkage
            customerId={item.customerId}
            isStaging={item.isStaging}
            handleChangeProps={item.handleChangeProps}
            openLabel={item.openLabel}
            openReject={item.openReject}
            openChildCustomer={(val) => handleOpenChild(val, item.customerId)}
            _onclose={() => handleClose(index)}
            isApproved={item?.isApproved}
            _updateParant={(val, close) => _updateParant(val, index, close)}
            updateParant={item?.updateParant}
            childTab={item?.childTab}
            isChild={item?.parant != null}
            active={item.active}
          />
        </div>
      ))}
    </>
  );
};

export default OpenCustomerLinkage;
