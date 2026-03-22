"use client";

import { AppCheckbox, AppTextInput, LoginPageWrapper, OverlayLoader } from "@app/components";
import { Assets } from "@app/components/assets";
import Toaster from "@app/components/common/Toaster";
import { Button } from "@app/components/ui/button";
import { useAppDispatch, useAppSelector } from "@app/lib/rtk/hooks";
import { useLoginMutation } from "@app/lib/services/api";
import { onLogin } from "@app/lib/services/reducers";
import { detectUsernameType } from "@app/lib/utils";
import { yupResolver } from "@hookform/resolvers/yup";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as Yup from "yup";
import { setAuthCookies } from "@app/app/actions/authActions";

type LoginFormInputs = {
  username: string;
  password: string;
  authChannel: string;
};

const validationSchema: Yup.ObjectSchema<LoginFormInputs> = Yup.object({
  username: Yup.string()
    .required("Username is required")
    .test("is-email-or-mobile", "Enter a valid email or mobile number", (value) => {
      if (!value) return false;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const mobileRegex = /^[6-9]\d{9}$/;
      return emailRegex.test(value) || mobileRegex.test(value);
    }),
  password: Yup.string().required("Password is required"),
  authChannel: Yup.string().default("email"),
});

export default function Page() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [rememberMe, setRememberMe] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
    getValues,
  } = useForm<LoginFormInputs>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      username: "",
      password: "",
      authChannel: "email",
    },
    mode: "onChange",
  });

  const [loginApi, loginRes] = useLoginMutation();
  const onLoginSubmit = (data: LoginFormInputs) => {
    loginApi({
      username: data?.username,
      password: data?.password,
      authChannel: detectUsernameType(data?.username),
    });
  };
  const authState = useAppSelector((s) => s.auth);
  useEffect(() => {
    // Only redirect if we have an absolute confirmation of authentication (State + Actual Token)
    if (authState.isAuthenticated && !authState.isVerifyFlow && authState.accessToken) {
      if (authState.roleId == 5 || authState.roleId == 4) {
        router.replace("/dashboard/orders");
      } else {
        router.replace("/dashboard/customer");
      }
    }
  }, [
    authState.isAuthenticated,
    authState.isVerifyFlow,
    authState.accessToken,
    authState.roleId,
    router,
  ]);

  useEffect(() => {
    if (loginRes?.isSuccess) {
      const username = getValues("username");
      const accessToken = loginRes.data?.data?.tokens?.accessToken || "";
      const refreshToken = loginRes.data?.data?.tokens?.refreshToken || "";

      if (accessToken) {
        setAuthCookies(accessToken, refreshToken);
      }

      dispatch(
        onLogin({
          userId: loginRes.data?.data?.user?.id || "",
          user: loginRes.data?.data?.user?.email || "",
          email: loginRes.data?.data?.user?.email || "",
          accessToken,
          refreshToken,
          username: username || "",
          userRole: loginRes.data?.data?.user?.role || undefined,
          authChannel: detectUsernameType(username),
          otp: loginRes.data?.data?.otp || undefined,
          isVerifyFlow: true,
        })
      );
      router.push("/otpVerification");
    } else if (loginRes?.isError) {
      const msg = (loginRes.error as any)?.data?.message;
      Toaster({
        type: "warning",
        title: "Login Error",
        description: String(msg) ?? "Username or Password is Incorrect!",
        duration: 10000,
      });
    }
  }, [loginRes]);

  if (authState.isAuthenticated && !authState.isVerifyFlow && authState.accessToken)
    return <OverlayLoader isVisible />;

  return (
    <LoginPageWrapper>
      <div className="bg-white w-full rounded-xl grid grid-cols-1 lg:grid-cols-2 overflow-hidden lg:min-h-[75vh]">
        {/* Left Panel */}
        <div className="hidden lg:block bg-loginPage h-full">
          <div className="bg-[url('/background2.svg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center justify-center p-6 lg:p-8 w-full h-full">
            <h2 className="text-2xl lg:text-3xl font-semibold text-center leading-snug">
              Welcome
              <br /> to Sun Pharma
            </h2>
            <div className="w-32 h-32 lg:w-60 lg:h-60 relative my-6">
              <Image
                src="/loginPageImage.svg"
                alt="Pharmacy Illustration"
                layout="fill"
                objectFit="contain"
                priority
              />
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="flex flex-col items-center justify-center px-4 py-6 md:px-6 lg:p-8 space-y-6">
          <div className="mb-0">
            <Assets.SunLogo height={120} width={120} />
          </div>

          <p className="text-muted-foreground text-sm text-center">
            Enter your credentials to access account
          </p>
          {/* <form className="w-full "> */}
          {/* Inputs */}
          <form className="w-full max-w-sm space-y-4" onSubmit={handleSubmit(onLoginSubmit)}>
            <AppTextInput
              label="Mobile number/Email address"
              validation={{ required: true }}
              left={<Assets.User height={22} width={22} />}
              control={control}
              name="username"
              config={{ specialChars: true, space: false, mobileOrEmail: true }}
            />

            <AppTextInput
              label="Password"
              type="password"
              validation={{ required: true }}
              left={<Assets.Lock />}
              control={control}
              name="password"
              config={{ specialChars: true, space: false }}
            />

            <div className="flex items-center justify-between flex-wrap gap-2">
              <AppCheckbox value={rememberMe} setValue={setRememberMe} label="Remember me" />
              <span
                className="text-foreground hover:underline text-xs text-right cursor-pointer"
                onClick={() => router.push("./forgotPassword")}
              >
                Forgot Password?
              </span>
            </div>

            {/* Login Button */}
            <Button
              type="submit"
              variant={"submit"}
              className={`w-full py-2 rounded-md transition`}
              disabled={!isValid || loginRes?.isLoading}
            >
              {loginRes?.isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Login"}
            </Button>
          </form>
          {/* </form> */}
        </div>
      </div>
    </LoginPageWrapper>
  );
}
