"use client";
import { AppTextInput } from "@app/components";
import { Assets } from "@app/components/assets";
import { Button } from "@app/components/ui/button";
import { useEffect, useState } from "react";
import Image from "next/image";
import { LoginPageWrapper } from "@app/components";
import { useRouter } from "next/navigation";
import { useForgotPasswordMutation } from "@app/lib/services/api";
import Toaster from "@app/components/common/Toaster";
import { Loader2 } from "lucide-react";
import { detectUsernameType } from "@app/lib/utils";
import { onLogin } from "@app/lib/services/reducers";
import { useAppDispatch } from "@app/lib/rtk/hooks";

export default function ForgotPassword() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [forgotPasswordApi, forgotPasswordRes] = useForgotPasswordMutation();
  const getOtp = () => {
    const data = {
      username: userMobile,
      authChannel: detectUsernameType(userMobile),
    };
    forgotPasswordApi(data);
  };

  useEffect(() => {
    if (forgotPasswordRes?.isSuccess) {
      dispatch(
        onLogin({
          user: userMobile || "",
          userId: "",
          accessToken: "",
          refreshToken: "",
          username: userMobile || "",
          authChannel: detectUsernameType(userMobile),
          otp: forgotPasswordRes.data?.data?.otp || undefined,
          isAuthenticated: false,
        })
      );
      router.replace("/otpVerification?forgotPassword=true"); // forgotPassword=true is passing to check the redirect is happening from forgot password in otp verification page
    } else if (forgotPasswordRes?.isError) {
      const msg = (forgotPasswordRes.error as any)?.data?.message;
      Toaster({
        type: "danger",
        title: "Password Reset Fail!",
        description: String(msg) ?? "Something went Wrong!",
        duration: 10000,
      });
    }
  }, [forgotPasswordRes]);

  const redirectLogin = () => {
    router.replace("/login");
  };

  // const [radio, setRadio] = useState('password');
  const [userMobile, setUserMobile] = useState("");
  return (
    <LoginPageWrapper>
      <div className="bg-white w-full rounded-xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden lg:min-h-[75vh]">
        {/* Left Panel */}
        <div className="hidden lg:block bg-loginPage h-full">
          <div className="bg-[url('/background2.svg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center justify-center p-6 lg:p-8 w-full h-full">
            <h2 className="text-2xl lg:text-3xl font-semibold text-center leading-snug">
              Hello, Mate
              <br /> SunPharma here
            </h2>
            <div className="w-32 h-32 lg:w-40 lg:h-40 relative my-10">
              <Image
                src="/ForgotPassword.svg"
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
          {/* Top Header */}
          <div className="flex items-center justify-between w-full mb-6">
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

          {/* Main Content */}
          <div className="flex-1 flex flex-col items-center justify-center space-y-5">
            <h2 className="text-xl md:text-2xl font-semibold">Forgot</h2>
            <p className="text-muted-foreground text-sm text-center px-4">
              Select what you forgot from below and enter registered mobile number. We will send you
              a 4-digit code.
            </p>

            <div className="w-full max-w-sm space-y-4">
              {/* <AppRadioGroup
                                name=""
                                options={[
                                    { label: "Password", value: "password" },
                                    { label: "Username", value: "username" },
                                ]}
                                value={radio}
                                onChange={(val) => setRadio(val)}
                            /> */}

              <AppTextInput
                label="User Name"
                value={userMobile}
                onChange={setUserMobile}
                // left={<Assets.Mobile height={24} width={24} className="text-foreground" />}
                left={<Assets.User height={22} width={22} className="text-foreground" />}
                type="email"
                config={{ specialChars: true }}
                validation={{ required: true }}
              />

              <Button
                type="submit"
                variant="submit"
                className="w-full py-2 rounded-md transition"
                onClick={getOtp}
                disabled={forgotPasswordRes?.isLoading}
              >
                {forgotPasswordRes?.isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Get OTP"
                )}
              </Button>
            </div>
          </div>

          {/* Back to Login */}
          <div className="pt-6 flex justify-center">
            <a
              className="text-selectedBorder text-sm cursor-pointer"
              onClick={() => redirectLogin()}
            >
              Back to login
            </a>
          </div>
        </div>
      </div>
    </LoginPageWrapper>
  );
}
