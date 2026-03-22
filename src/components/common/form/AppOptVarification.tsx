"use client";
import { useState, useEffect } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@app/components/ui/input-otp";
import { z } from "zod";

const AppOptVarificationSchema = z.object({
  otp: z.string().nullable().optional(),  
  setOtpAction: z.function().args(z.string().nullable()).returns(z.void()),
  isLogin: z.boolean().optional(),
  timeLeftProp: z.number().optional(),
  isRunningProp: z.boolean().optional(),
  submitOtpAction: z.function().args().returns(z.void()),
});

type AppOptVarificationProps = z.infer<typeof AppOptVarificationSchema>;

export function AppOptVarification({otp ,setOtpAction, isLogin = false, timeLeftProp, isRunningProp, submitOtpAction}: AppOptVarificationProps) {
  const [timeLeft, setTimeLeft] = useState(timeLeftProp || 60);
  const [isRunning, setIsRunning] = useState(isRunningProp ?? true);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins)}:${String(secs).padStart(2, "0")} Sec`;
  };

  const startTimer = () => {
    setTimeLeft(60);
    setIsRunning(true);
  };

  const generateOTP = () => {
    startTimer();
    const newOtp = Math.floor(1000 + Math.random() * 9000);
    setOtpAction(String(newOtp));
  };

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (otp?.length === 6) {
    submitOtpAction();
  }
  }, [otp]);

  return (
    <div className="mt-3 w-full">
      {isLogin ? (
        <div className="flex flex-col items-center space-y-4 text-center">
          {/* Centered OTP */}
          <InputOTP maxLength={6} value={otp ? String(otp) : "" } onChange={setOtpAction}>
            <InputOTPGroup className="flex gap-4">
              {[...Array(6)].map((_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className="h-9 w-9 p-5 rounded-xl border border-black/50 text-lg text-center"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>

          {/* Message and Timer */}
          <div className="space-y-1">
            <p className="text-muted-foreground text-sm">Didn’t get the code?</p>
            <p
              className="text-sm font-medium cursor-pointer text-muted-foreground"
              onClick={generateOTP}
            >
              Resend Code <span className="text-selectedBorder">in {formatTime(timeLeft)}</span>
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          {/* Inline OTP */}
          <div className="flex justify-start">
            <InputOTP maxLength={6} value={otp ? String(otp) : "" } onChange={setOtpAction}>
              <InputOTPGroup className="flex gap-3">
                {[...Array(6)].map((_, index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className="p-2 h-6 w-6 text-xs rounded-lg border border-black/50 text-center"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          {/* Right Timer */}
          <div className="text-right flex flex-col gap-1">
            <p className="text-selectedBorder text-xs">
              {formatTime(timeLeft)}
            </p>
            <p
              className={`text-muted-foreground text-xs ${timeLeft!==0?"pointer-events-none":""} cursor-pointer`}
              onClick={generateOTP}
            >
              Resend
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
