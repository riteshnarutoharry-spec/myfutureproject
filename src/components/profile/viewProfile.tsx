import { useEffect, useRef, useState } from "react";
import { Assets } from "../assets";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";
import { USERROLES } from "@app/lib/ENUM";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import DropdownWithCard from "../common/DropdownWithCard";
import { getFullResponse, onLogin } from "@app/lib/services/reducers";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { useRouter } from "next/navigation";


type DropdownType = "state" | "city" | "station" | "division" | "cfa" | null;

function ViewProfile() {
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownType>(null);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState<boolean>(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const userDetails = useSelector((state: RootState) => state.auth);
  const allUserDetails = useAppSelector(getFullResponse);
  const dispatch = useAppDispatch();

  const allStates = Array.isArray(userDetails?.stateName)
    ? userDetails.stateName
    : userDetails?.stateName
      ? [userDetails.stateName]
      : [];

  const allCities = Array.isArray(userDetails?.cityName)
    ? userDetails.cityName
    : userDetails?.cityName
      ? [userDetails.cityName]
      : [];

  const allStationCodes = userDetails?.profilestationCodes ?? [];
  const allDivisions = userDetails?.divisionNames ?? [];
  const allCfaNames: string[] = userDetails?.cfaNames ?? [];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);


  const renderExpandableText = (
    items: any[],
    renderItem: (i: any) => string,
    type: DropdownType
  ) => {
    if (!items.length) return "-";

    const firstTwo = items.slice(0, 2).map(renderItem).join(", ");
    const remaining = items.length - 2;

    return (
      <>
        {firstTwo}
        {remaining > 0 && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setOpenDropdown(openDropdown === type ? null : type);
            }}
            className="pl-1 text-orange-500 font-bold underline cursor-pointer"
          >
            +{remaining}
          </span>
        )}
      </>
    );
  };


  const Dropdown = ({
    title,
    items,
    renderItem,
    top,
  }: {
    title: string;
    items: any[];
    renderItem: (i: any) => string;
    top: string;
  }) => (
    <div
      className={`absolute ${top} right-[30px] w-[280px] bg-white border border-[#EDEDED]
      rounded-lg shadow-[0px_3px_20px_0px_rgba(0,0,0,0.16)]
      max-h-[350px] overflow-y-auto z-[9999] p-2`}
    >
      <div className="text-xs font-semibold px-2 py-2 text-[#777777]">
        {title} ({items.length})
      </div>

      {items.map((item, idx) => (
        <div
          key={idx}
          onClick={() => setOpenDropdown(null)}
          className="px-3 py-2 text-sm text-[#2B2B2B] cursor-pointer
          border-b last:border-none hover:bg-gray-100"
        >
          {renderItem(item)}
        </div>
      ))}
    </div>
  );

  const CustomerCard: React.FC<any> = ({ customer, isSelected, onClick }) => {
    return (
      <div
        onClick={onClick}
        className={`py-3 px-3 rounded-lg cursor-pointer transition-all m-2 ${isSelected
            ? "bg-[rgba(247,148,30,0.05)] border border-[#F7941E]"
            : "bg-white border border-transparent hover:border-gray-200"
          }`}
      >
        <h3 className="text-sm font-bold text-[#2B2B2B] mb-1">
          {customer?.userDetails[0].generalDetails?.clinicName}
        </h3>
        <p className="text-xs text-[#777777]">
          {customer?.userDetails[0].generalDetails?.cityName}
        </p>
      </div>
    );
  };

  useEffect(() => {
    if (selectedCustomer) {
      const stationCodesArray = selectedCustomer.stationCodes;
      dispatch(
        onLogin({
          isAuthenticated: true,
          user: selectedCustomer?.email || "",
          accessToken: selectedCustomer?.accessToken || "",
          refreshToken: selectedCustomer?.refreshToken || "",
          userId: selectedCustomer?.userId || 0,
          subrolename: selectedCustomer?.subrolename || selectedCustomer?.subRoleName || undefined,
          userRole: selectedCustomer?.roleName || undefined,
          roleId: selectedCustomer?.roleId,
          subroleId: selectedCustomer?.subroleId || undefined,
          stationCode: selectedCustomer?.stationCode || undefined,
          stationCodes: JSON.stringify(stationCodesArray || []),
          uploadCustomerDocs: selectedCustomer?.userDetails?.[0]?.uploadCustomerDocs || false,
          permissions: selectedCustomer?.permissions || [],
          isVerifyFlow: false,
          mobile: selectedCustomer?.mobile || "",
          name: selectedCustomer?.name || "",
          divisions: JSON.stringify(selectedCustomer?.userDetails?.[0]?.divisions || []),
          city: selectedCustomer?.userDetails?.[0]?.cityCode || "",
          state: selectedCustomer?.userDetails?.[0]?.stateCode || "",
          cityName: selectedCustomer?.userDetails?.[0]?.cityName,
          stateName: selectedCustomer?.userDetails?.[0]?.stateName,
          cfaNames: selectedCustomer?.userDetails?.[0]?.cfaNames,
          address: selectedCustomer?.userDetails?.[0]?.address,
          reportToName: selectedCustomer?.userDetails?.[0]?.reportToName,
          reportToCode: selectedCustomer?.userDetails?.[0]?.reportToCode,
          divisionNames: selectedCustomer?.userDetails?.[0]?.divisionNames,
          profilestationCodes: selectedCustomer?.userDetails?.[0]?.stationCodes,
          divisionIds: selectedCustomer?.userDetails?.[0]?.divisionIds || [],
          currentId: selectedCustomer?.customerId,
          clinicName: selectedCustomer?.userDetails?.[0]?.generalDetails?.clinicName,
        })
      );
      const userDetails = selectedCustomer?.userDetails?.[0];
      if (userDetails?.uploadCustomerDocs) {
        router.replace(
          `/dashboard/customer/${userDetails.stgCustomerId}?isStaging=true&isExisting=true`
        );
      }
      window.location.reload();
    }
  }, [selectedCustomer])

  return (

    <Popover>
      <PopoverTrigger asChild>
        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setOpenDropdown(null);
          }}
          className={`h-12 w-12 flex items-center justify-center rounded-full
          ${isOpen ? "bg-orange-50" : ""}`}
        >
          <Assets.Profile />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 m-3" align="start">
        <div>
          <div className="fixed -top-3.5 right-12">
            <Assets.PopupArrow />
          </div>

          <div className="min-w-[330px] bg-white rounded-xl shadow-[0px_3px_20px_0px_rgba(0,0,0,0.16)]">
            <div className="p-4 border-b border-[#EDEDED]">
              {
                allUserDetails?.length > 1 ? (
                  <DropdownWithCard
                    width="100%"
                    isOpen={isUserDropdownOpen}
                    setIsOpen={(value) => {
                      if (allUserDetails?.length === 0) return;
                      setIsUserDropdownOpen(value);
                    }}
                    isActive={false}
                    selectedText={selectedCustomer?.clinicName ?? userDetails?.clinicName}
                    hideScrollbar={true}
                  >
                    {allUserDetails.map((customer: any) => (
                      <CustomerCard
                        key={customer?.data?.customerId}
                        customer={customer?.data}
                        isSelected={(selectedCustomer?.customerId || userDetails?.currentId) == customer?.data?.customerId}
                        onClick={() => {
                          setSelectedCustomer(customer?.data);
                          setIsUserDropdownOpen(false);
                        }}
                      />
                    ))}
                  </DropdownWithCard>
                ) : (
                  <div className="font-bold text-lg pl-3">
                    {userDetails?.name}
                  </div>
                )
              }

              <div className="flex flex-col gap-3 mt-3 text-sm">
                {/* Mobile */}
                <div className="flex items-center gap-2 pl-3">
                  <Assets.Profilemobile />
                  <span className="text-[#2B2B2B]">{userDetails?.mobile}</span>
                </div>

                {/* Role */}
                <div className="flex items-center gap-2 pl-3">
                  <Assets.Profilerole />
                  <span className="text-[#2B2B2B]">
                    {userDetails?.subrolename || userDetails?.userRole || "-"}
                  </span>
                </div>

                {/* State */}
                <div className="flex items-center gap-2 pl-3">
                  <Assets.Profilelocation />
                  <span className="text-[#2B2B2B]">
                    {renderExpandableText(allStates, (s) => s?.stateName || s, "state")}
                  </span>
                </div>

                {openDropdown === "state" && (
                  <Dropdown
                    title="All States"
                    items={allStates}
                    renderItem={(s) => s?.stateName || s}
                    top="top-[160px]"
                  />
                )}

                {/* City (NEW) */}
                {userDetails?.userRole !== USERROLES.DISTRIBUTIONADMIN && (
                  <div className="flex items-center gap-2 pl-3">
                    <Assets.ProfileCity />
                    {userDetails?.hqName ? (
                      <span className="text-[#2B2B2B]">{userDetails?.hqName}</span>
                    ) : (
                      <span className="text-[#2B2B2B]">
                        {renderExpandableText(allCities, (c) => c?.cityName || c, "city")}
                      </span>
                    )}
                  </div>
                )}

                {openDropdown === "city" && (
                  <Dropdown
                    title="All Cities"
                    items={allCities}
                    renderItem={(c) => c}
                    top="top-[190px]"
                  />
                )}

                {/* Station Code */}
                {userDetails?.userRole !== USERROLES.CUSTOMER &&
                  userDetails?.userRole !== USERROLES.DISTRIBUTIONADMIN && (
                    <div className="flex items-center gap-2 pl-3">
                      <Assets.ProfileStationCode />
                      <span className="text-[#777777]">Station Code :</span>
                      <span className="text-[#2B2B2B]">
                        {renderExpandableText(
                          allStationCodes,
                          (s) => s?.stationName || s,
                          "station"
                        )}
                      </span>
                    </div>
                  )}

                {openDropdown === "station" && (
                  <Dropdown
                    title="All Station Codes"
                    items={allStationCodes}
                    renderItem={(s) => s?.stationName || s}
                    top="top-[220px]"
                  />
                )}

                {/* CFA */}
                {userDetails?.userRole !== USERROLES.CUSTOMER &&
                  userDetails?.userRole !== USERROLES.COMPANYUSER && (
                    <div className="flex items-center gap-2 pl-3">
                      <Assets.Profilecfa />
                      <span className="text-[#2B2B2B]">
                        {renderExpandableText(allCfaNames, (c) => c, "cfa")}
                      </span>
                    </div>
                  )}

                {openDropdown === "cfa" && (
                  <Dropdown
                    title="All CFAs"
                    items={allCfaNames}
                    renderItem={(c) => c}
                    top="top-[190px]"
                  />
                )}

                {/* Reports To */}
                {userDetails?.userRole !== USERROLES.CUSTOMER && (
                  <div className="flex items-center gap-2 pl-3">
                    <Assets.Profilereports />
                    <span className="text-[#777777]">Reports To :</span>
                    <span className="text-[#2B2B2B]">
                      {userDetails?.reportToName ?? "-"}
                    </span>
                  </div>
                )}

                {/* Division */}
                <div className="flex items-center gap-2 pl-3">
                  <Assets.Profiledivision />
                  <span className="text-[#777777]">Division :</span>
                  <span className="text-[#2B2B2B]">
                    {renderExpandableText(allDivisions, (d) => d, "division")}
                  </span>
                </div>

                {openDropdown === "division" && (
                  <Dropdown
                    title="All Divisions"
                    items={allDivisions}
                    renderItem={(d) => d}
                    top={
                      userDetails?.userRole === USERROLES.DISTRIBUTIONADMIN
                        ? "top-[260px]"
                        : userDetails?.userRole === USERROLES.COMPANYUSER
                          ? "top-[290px]"
                          : userDetails?.userRole === USERROLES.CUSTOMER
                            ? "top-[220px]"
                            : "top-[260px]"
                    }
                  />
                )}
              </div>
            </div>

            {/* Logout */}
            <Link
              href="/logout"
              className="flex items-center gap-3 px-4 py-3 pl-7 border-t border-[#EDEDED]"
            >
              <Assets.Logout />
              Logout
            </Link>
          </div>
        </div>
      </PopoverContent>
    </Popover>

  );
}

export default ViewProfile;
