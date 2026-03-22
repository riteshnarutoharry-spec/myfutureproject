import { AppOptVarification, AppTextInput } from "@app/components";
import { Control, useController } from "react-hook-form";
import { RegistrationFormType } from "../page";
import z from "zod";
import { _maxLength } from "zod/v4/core";
import { useAppSelector } from "@app/lib/rtk/hooks";


const VerifyTypes = z.union([z.literal(0), z.literal(1), z.literal(2)]);
export const otpVerificationPropsSchema = z.object({
  label: z.string(),
  control: z.any(),
  name: z.string(),
  verifyType: z.number(),
  setVerifyType: z.function().args(VerifyTypes).returns(z.void()),
  verifiedTypes: z.array(VerifyTypes),
  type: VerifyTypes,
  otp: z.string().nullable().optional(),
  setOtp: z.function().args(z.string().nullable()).returns(z.void()),
  submitOtpAction: z.function().args().returns(z.void()),
  verifiedTypeNames: z.string(),
  disabled : z.boolean().optional(),
  setOnChange: z.function().args(z.any()).returns(z.void()).optional(),
  required: z.boolean().optional()
});

export type OtpVerificationProps = z.infer<typeof otpVerificationPropsSchema>;

export const OtpVerificationOnBoarding = ({
  control,
  label,
  name,
  verifyType,
  setVerifyType,
  type,
  otp,
  setOtp, submitOtpAction, verifiedTypes, verifiedTypeNames,disabled = false,
  setOnChange,
  required
}: OtpVerificationProps) => {

  const isVerified = verifiedTypes.includes(type);
  const mandatoryField = useAppSelector((s) => s.common.attributeMandatoryField);
  disabled = isVerified
  const {
    field: Name,
    fieldState: { error: fieldError }
  } = useController({
    name,
    control
  });
  const {
    fieldState: { error: fieldErr }
  } = useController({
    name: verifiedTypeNames,
    control
  });
  return (
    <div>
      <AppTextInput
        disabled={disabled?disabled:verifyType!==0}
        label={label}
        validation={{ required: required || false, maxLength:label=="Mobile Number"?30:241 }}
        onChange={(val)=>{setOnChange?.(val);setOtp('');}}
        right={
          !isVerified && verifyType !== type ? (
            <span
              className="text-submitButton text-sm cursor-pointer"
              onClick={() => 
                {
                  if(!fieldError && Name.value){
                  setVerifyType(type)
                }}
                }
            >
              Verify{mandatoryField[verifiedTypeNames] ? "*" : ""}
            </span>
          ) : isVerified ? (
            <span className="text-submitButton text-sm">Verified</span>
          ) : null
        }
        control={control}
        name={name}
        config={type===1?{allow:"number"}:{specialChars:true}}
        
      />
      {fieldErr && !fieldError && (
        <p className="mt-1 text-sm text-destructive">{fieldErr.message}</p>
      )}
      {verifyType === type && !fieldError && <AppOptVarification submitOtpAction={submitOtpAction} otp={otp} setOtpAction={setOtp} isLogin={false} />}
    </div>
  );
};
