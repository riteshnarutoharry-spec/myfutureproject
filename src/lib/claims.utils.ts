
export const calculateFinalDNAmount = (row: any) => {
  const invoiceQty = Number(row.orderQty);
  const supplyQty = Number(row.claimedQty);
  const shortSupplyQty = Number(row.shortSuppyQty);
  const approvedRate = Number(row.approvedRate);
  const supplyRate = Number(row.distributorSupplyRate);
  const pts = Number(row.pts);

  const primaryInvoiceRate = approvedRate - approvedRate * 0.10;

  const effectiveQty = Math.min(invoiceQty, supplyQty);

  const approvedAmount = effectiveQty * approvedRate;
  const suppliedAmount = supplyQty * supplyRate;

  const dn = suppliedAmount - approvedAmount;

  const additionalDN = (pts - primaryInvoiceRate) * shortSupplyQty;

  let effectiveDN = 0;
  let finalDN = 0;

  if (dn < 0) {
    effectiveDN = 0;
    finalDN = additionalDN;
  } else {
    effectiveDN = dn;
    finalDN = dn + additionalDN;
  }

  return {
    dn: Number(dn.toFixed(2)),
    additionalDN: Number(additionalDN.toFixed(2)),
    effectiveDN: Number(effectiveDN.toFixed(2)),
    finalDN: Number(finalDN.toFixed(2)),
  };
};

export const transformByType = (
  value: any,
  type?: "string" | "number" | "boolean"
) => {
  if (value == null) return value;

  switch (type) {
    case "number":
      return Number(value);

    case "boolean":
      return Boolean(value);

    case "string":
      return String(value);

    default:
      return value;
  }
};

export const filterTransform = (
  value: any,
  type?: "string" | "number" | "boolean"
) => {
  if (!value) return;
  if (Array.isArray(value)) {
    return (value ?? []).map((x: any) =>
      transformByType(x?.value, type)
    );
  }


  return transformByType(value, type);
};


export const valueToFixed = (value: any, digit: number = 2) => {
  if (!value) return 0;
  const newValue = Number(value ?? 0);
  return isNaN(newValue) ? 0 : newValue.toFixed(digit);
};


export const getTime = (date: any) => {

  const time = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));

  return time;
};