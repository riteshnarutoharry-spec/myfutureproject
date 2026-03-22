import { FC } from "react";
import { z } from "zod";
import { Button } from "@app/components/ui/button";
import { Assets } from "@app/components/assets";
import { Card, CardContent } from "@app/components/ui/card";
import { useRouter } from "next/navigation";
import Toaster from "@app/components/common/Toaster";

const successModalSchema = z.object({
  isVisible: z.boolean(),
  onClose: z.function().args().returns(z.void()),
  title: z.string().optional(),
  message: z.string().optional(),
  icon: z.custom<React.ReactNode>().optional(),
  redirectTo: z.string().optional(),
  customerCode: z.number().optional(),
  replaceRoute: z.boolean().optional(),
  onOkayClick: z.function().args().returns(z.void()).optional(),
});

type SuccessModalProps = z.infer<typeof successModalSchema>;

export const SuccessModal: FC<SuccessModalProps> = ({
  isVisible,
  onClose,
  title = "Successful!",
  message = `We have received your information, It will take upto 24 hours to approved, if we found any issue our team will get back to you`,
  icon,
  redirectTo='/dashboard/customer',
  customerCode,
  replaceRoute=false,
  onOkayClick
}) => {
  const router = useRouter();
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 -z-10 w-full h-full bg-primary-foreground">
        <Assets.onBoardBG className="w-full h-full" />
      </div>

      <div className="relative w-full min-h-screen flex justify-center items-start px-8 py-10">
        <Card className="w-full h-[83vh] border-0 rounded-2xl max-w-2xl shadow-lg bg-white">
          <CardContent className="py-2 h-full flex flex-col items-center justify-center">
            <div className="flex justify-center mb-8">
              <Assets.SunLogo height={120} width={120} />
            </div>

            <div className="flex justify-center mb-4">{icon || <Assets.SuccessCheck />}</div>

            <h2 className="text-xl font-semibold text-foreground mb-2">{title}</h2>

            <p className="text-sm text-disabled text-center w-3/5 mx-auto mb-2">{message}</p>

            {/* {customerCode && <p className="text-sm text-foreground text-center p-2 rounded-2xl bg-disabled/8">Customer Code: {customerCode}</p>} */}

            <div className="mt-6">
              <Button onClick={() => { 
                Toaster({
                  type: "success",
                  title: "Success",
                  description: "Registration Successful!",
                  duration: 10000,
                });   
                if (replaceRoute) {
                  router.replace(redirectTo);
                } else {
                  router.push(redirectTo);
                }
                onOkayClick?.();
              }} 
              className="bg-submitButton w-35">
                Okay
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
