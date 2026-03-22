"use client";

import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { LoginPageWrapper, OverlayLoader } from "@app/components";
import Image from "next/image";
import { useRouter} from "next/navigation";
import { Button } from "@app/components/ui/button";
import { getFullResponse, onLogin } from "@app/lib/services/reducers";
import { useSelector } from "react-redux";
import { RootState } from "@app/lib/rtk/store";


export default function Page() {
    const router = useRouter();
    const authState = useAppSelector((s) => s.auth);
    const verifyRes = useSelector((state: RootState) => state.auth.fullResponse as any);
    const dispatch = useAppDispatch();
    const [selectedUser, setUser] = useState<number | null>(null);

    useEffect(() => {
        if (authState.isAuthenticated && !authState.isVerifyFlow) {
            if (authState.roleId == 5) {
                router.replace("/dashboard/orders");
            } else {
                router.replace("/dashboard/customer");
            }
        }
    }, [])

    const onSubmit=()=>{
        const stationCodesArray = verifyRes?.[Number(selectedUser)]?.data?.stationCodes;
        const selectedData= verifyRes?.[Number(selectedUser)]?.data
        dispatch(
            onLogin({
                isAuthenticated: true,
                user: selectedData?.email || "",
                accessToken: selectedData?.accessToken || "",
                refreshToken: selectedData?.refreshToken || "",
                userId: selectedData?.userId || 0,
                subrolename: selectedData?.subrolename || selectedData?.subRoleName || undefined,
                userRole: selectedData?.roleName || undefined,
                roleId: selectedData?.roleId,
                subroleId: selectedData?.subroleId || undefined,
                stationCode: selectedData?.stationCode || undefined,
                stationCodes: JSON.stringify(stationCodesArray || []),
                // username: username || "",
                // userRole: selectedData?.user?.role || undefined,
                // authChannel: detectUsernameType(username),
                // otp: selectedData?.otp || undefined,
                uploadCustomerDocs:selectedData?.userDetails?.[0]?.uploadCustomerDocs || false,
                permissions: selectedData?.permissions || [],
                isVerifyFlow: false,
                mobile: selectedData?.mobile || "",
                name: selectedData?.name || "",
                divisions: JSON.stringify(selectedData?.userDetails?.[0]?.divisions || []),
                city: selectedData?.userDetails?.[0]?.cityCode || "",
                state: selectedData?.userDetails?.[0]?.stateCode || "",
                cityName: selectedData?.userDetails?.[0]?.cityName,
                stateName: selectedData?.userDetails?.[0]?.stateName,
                cfaNames: selectedData?.userDetails?.[0]?.cfaNames,
                address: selectedData?.userDetails?.[0]?.address,
                reportToName: selectedData?.userDetails?.[0]?.reportToName,
                reportToCode: selectedData?.userDetails?.[0]?.reportToCode,
                divisionNames: selectedData?.userDetails?.[0]?.divisionNames,
                profilestationCodes: selectedData?.userDetails?.[0]?.stationCodes,
                divisionIds: selectedData?.userDetails?.[0]?.divisionIds || [],
                currentId: selectedData?.customerId,
                clinicName: selectedData?.userDetails?.[0]?.generalDetails?.clinicName,
            })
        );
              const userDetails = selectedData?.userDetails?.[0];
      if (userDetails?.uploadCustomerDocs) {
        router.replace(
          `/dashboard/customer/${userDetails.stgCustomerId}?isStaging=true&isExisting=true`
        );
      }else {
        if (selectedData?.roleId == 5) {
          router.replace("/dashboard/orders");
        } else {
          router.replace("/dashboard/customer");
        }
      }
    }




    if (authState.isAuthenticated && !authState.isVerifyFlow) return <OverlayLoader isVisible />;

    return (
        <LoginPageWrapper>
            <div className="bg-white w-full rounded-xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden lg:min-h-[75vh]">
                {/* Left Panel */}
                <div className="hidden lg:block bg-loginPage h-full rounded-xl">
                    <div className="bg-[url('/background2.svg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center justify-center p-6 lg:p-8 w-full h-full">
                        <h2 className="text-2xl lg:text-3xl font-semibold text-center leading-snug">
                            Hello, Mate
                            <br /> SunPharma here
                        </h2>
                        <div className="w-32 h-32 lg:w-60 lg:h-60 relative my-6">
                            <Image
                                src="/accountSelectionImage.svg"
                                alt="Uesr Role Image"
                                layout="fill"
                                objectFit="contain"
                                priority
                            />
                        </div>
                        <h2 className="text-xl  font-semibold text-center leading-snug">Select User Account</h2>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="flex flex-col items-center justify-between  px-4 py-6 md:px-6 lg:p-8 space-y-6">
                    <div className="w-full flex items-center gap-3 flex-col">
                        <h2 className=" font-bold text-2xl">Account Selection</h2>
                        {verifyRes?.map((user:any,index:number)=>
                        <div key={index} className={` border-[0.5px] rounded-xl ${selectedUser===index ? "border-[#F7941E] bg-[#fef9f3] ":" border-[#D9D9D9] bg-[#fbfbfb]"} w-full px-3 py-2`} onClick={()=>setUser(Number(index))}>
                            <h2 className=" font-bold text-[16px]">{user?.data?.userDetails?.[0]?.generalDetails?.clinicName}</h2>
                            <h2 className=" font-normal text-[14px]">{user?.data?.userDetails?.[0]?.cityName}</h2>
                        </div>)}
                    </div>

                    {/* Inputs */}
                    <div className="w-full max-w-sm space-y-4">

                        {/* Login Button */}
                        <Button
                            type="button"
                            variant={(selectedUser!==null)?"submit":"default"}
                            onClick={()=>onSubmit()}
                            className={`w-full h-12 py-2 rounded-md transition`}
                        //   disabled={!isValid || loginRes?.isLoading}
                        >
                            {/* {loginRes?.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Get Started"} */}
                            Get Started
                        </Button>
                    </div>
                </div>
            </div>
        </LoginPageWrapper>
    );
}