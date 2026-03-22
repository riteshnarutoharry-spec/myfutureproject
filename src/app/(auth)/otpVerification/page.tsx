"use client";
import { AppOptVarification, LoginPageWrapper } from "@app/components";
import { Assets } from "@app/components/assets";
import { Button } from "@app/components/ui/button";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useVerifyOtpMutation } from "@app/lib/services/api";
import Toaster from "@app/components/common/Toaster";
import { Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { detectUsernameType } from "@app/lib/utils";
import { onLogin, verifyOtpResponse } from "@app/lib/services/reducers";
import { useSearchParams } from "next/navigation";
import { setAuthCookies, setCookies } from "@app/app/actions/authActions";

export default function OtpVerification() {
  const dispatch = useAppDispatch();
  const authState = useAppSelector((s) => s.auth);
  const [otpInput, setOtpInput] = useState<string | undefined | null>(
    authState?.otp != null ? String(authState.otp) : authState?.otp
  );
  // String(authState?.otp)
  const router = useRouter();
  const [verifyOtpApi, verifyOtpRes] = useVerifyOtpMutation();
  const searchParams = useSearchParams();
  const forgotPassword = searchParams.get("forgotPassword") === "true" ? true : false;

  const verifyOtp = () => {
    const data = {
      username: authState?.username || "",
      authChannel: authState?.authChannel || detectUsernameType(authState?.username || ""),
      otp: Number(otpInput),
      isReset: forgotPassword,
    };
    verifyOtpApi(data);
  };
  useEffect(() => {
    if (authState.isAuthenticated && !authState.isVerifyFlow) {
      if (authState.roleId == 5) {
        router.replace("/dashboard/orders");
      } else {
        router.replace("/dashboard/customer");
      }
    }
  }, []);
  useEffect(() => {
    if (verifyOtpRes.isSuccess) {
      const stationCodesArray = (verifyOtpRes.data?.data as any)?.stationCodes;
      if (Array.isArray(verifyOtpRes.data?.data)) {
        dispatch(verifyOtpResponse(verifyOtpRes.data?.data as any));
        router.replace("/accountSelection");
        return;
      }

      const accessToken = verifyOtpRes.data?.data?.accessToken || "";
      const refreshToken = verifyOtpRes.data?.data?.refreshToken || "";

      if (accessToken) {
        setAuthCookies(accessToken, refreshToken);
      }

      dispatch(
        onLogin({
          isAuthenticated: forgotPassword ? false : true,
          user: verifyOtpRes.data?.data?.email || "",
          email: verifyOtpRes.data?.data?.email || "",
          accessToken: verifyOtpRes.data?.data?.accessToken || "",
          refreshToken: verifyOtpRes.data?.data?.refreshToken || "",
          userId: verifyOtpRes.data?.data?.userId || 0,
          subrolename:
            verifyOtpRes.data?.data?.subrolename ||
            verifyOtpRes.data?.data?.subRoleName ||
            undefined,
          userRole: verifyOtpRes.data?.data?.roleName || undefined,
          roleId: verifyOtpRes.data?.data?.roleId,
          subroleId: verifyOtpRes.data?.data?.subroleId || undefined,
          stationCode: verifyOtpRes.data?.data?.stationCode || undefined,
          stationCodes: JSON.stringify(stationCodesArray || []),
          // username: username || "",
          // userRole: verifyOtpRes.data?.data?.user?.role || undefined,
          // authChannel: detectUsernameType(username),
          // otp: verifyOtpRes.data?.data?.otp || undefined,
          uploadCustomerDocs:
            verifyOtpRes.data?.data?.userDetails?.[0]?.uploadCustomerDocs || false,
          stgCustomerId: verifyOtpRes.data?.data?.userDetails?.[0]?.stgCustomerId || null,
          permissions: verifyOtpRes.data?.data?.permissions || [],
          isVerifyFlow: false,
          mobile: verifyOtpRes.data?.data?.mobile || "",
          name: verifyOtpRes.data?.data?.name || "",
          divisions: JSON.stringify(verifyOtpRes.data?.data?.userDetails?.[0]?.divisions || []),
          city: verifyOtpRes.data?.data?.userDetails?.[0]?.cityCode || "",
          state: verifyOtpRes.data?.data?.userDetails?.[0]?.stateCode || "",
          cityName: verifyOtpRes.data?.data?.userDetails?.[0]?.cityName,
          stateName: verifyOtpRes.data?.data?.userDetails?.[0]?.stateName,
          cfaNames: verifyOtpRes.data?.data?.userDetails?.[0]?.cfaNames,
          address: verifyOtpRes.data?.data?.userDetails?.[0]?.address,
          reportToName: verifyOtpRes.data?.data?.userDetails?.[0]?.reportToName,
          reportToCode: verifyOtpRes.data?.data?.userDetails?.[0]?.reportToCode,
          divisionNames: verifyOtpRes.data?.data?.userDetails?.[0]?.divisionNames,
          profilestationCodes: verifyOtpRes.data?.data?.userDetails?.[0]?.stationCodes,
          divisionIds: verifyOtpRes.data?.data?.userDetails?.[0]?.divisionIds || [],
          lastLoginDate: verifyOtpRes?.data?.data?.lastLoginDate || new Date().toISOString(),
          currentId: Number(verifyOtpRes?.data?.data?.customerId),
        })
      );
      const userDetails = verifyOtpRes.data?.data?.userDetails?.[0];
      if (userDetails?.uploadCustomerDocs) {
        router.replace(
          `/dashboard/customer/${userDetails.stgCustomerId}?isStaging=true&isExisting=true`
        );
      } else if (forgotPassword) {
        setCookies("resetToken", verifyOtpRes?.data?.data?.resetToken ?? '')
        router.replace("/changePassword");
      } else {
        if (verifyOtpRes.data?.data?.roleId == 5) {
          router.replace("/dashboard/orders");
        } else {
          router.replace("/dashboard/customer");
        }
      }
    } else if (verifyOtpRes?.isError) {
      const msg = (verifyOtpRes.error as any)?.data?.message;
      Toaster({
        type: "warning",
        title: "Login Error",
        description: String(msg) ?? "Invalid OTP!",
        duration: 10000,
      });
    }
  }, [verifyOtpRes]);

  const redirectLogin = () => {
    router.replace("/login");
  };

  return (
    <LoginPageWrapper>
      <div className="bg-white w-full rounded-xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden lg:min-h-[75vh]">
        <div className="hidden lg:block bg-loginPage h-full">
          <div className="bg-[url('/background2.svg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center justify-center p-6 lg:p-8 w-full h-full">
            <h2 className="text-2xl lg:text-3xl font-semibold text-center leading-snug">
              Hello, Mate
              <br /> SunPharma here
            </h2>
            <div className="w-32 h-32 lg:w-40 lg:h-40 relative my-10">
              <Image
                src="/OtpPage.svg"
                alt="Pharmacy Illustration"
                layout="fill"
                objectFit="contain"
                priority
              />
            </div>
            <p className="text-center text-sm md:text-base lg:text-xl leading-relaxed">
              Forgot your Username/password?
              <br />
              Don’t worry, we have got
              <br />
              you covered
            </p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex flex-col px-4 py-6 md:px-6 lg:p-8">
          <div className="flex items-center justify-between w-full">
            <div className="flex-1 flex justify-start">
              <div onClick={() => redirectLogin()} className="cursor-pointer">
                <Assets.LeftIconWithCircle height={32} width={32} />
              </div>
            </div>
            <div className="flex-1 flex justify-center">
              <Assets.SunLogo height={120} width={120} />
            </div>
            <div className="flex-1" />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center space-y-5">
            {/* Heading */}
            <h2 className="text-xl md:text-2xl font-semibold mb-0">OTP Verification</h2>
            <p className="text-muted-foreground text-sm text-center px-4">
              We have sent a verification code to your registered mobile number.
            </p>

            <div className="w-full max-w-sm space-y-4">
              <AppOptVarification
                otp={otpInput}
                setOtpAction={setOtpInput}
                isLogin={true}
                timeLeftProp={55}
                isRunningProp={true}
                submitOtpAction={verifyOtp}
              />
            </div>
            <Button
              type="button"
              variant="submit"
              className="w-full py-2 rounded-md transition"
              onClick={verifyOtp}
              disabled={verifyOtpRes?.isLoading}
            >
              {verifyOtpRes?.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
            </Button>
          </div>
        </div>
      </div>
    </LoginPageWrapper>
  );
}
