import { z } from "zod";
import {FC, ReactNode } from "react";
import { cn } from "@app/lib/utils";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogTitle,
  DialogDescription,
} from "@app/components/ui/dialog";
import { Assets } from "../assets";

const modalSchema = z.object({
  isOpen: z.boolean(),
  onClose: z.function().args().returns(z.void()).optional(),
  title: z.string().optional().nullable(),
  description: z.string().optional(),
  children: z.custom<ReactNode>(),
  className: z.string().optional(),
  showCloseButton: z.boolean().optional().default(true).optional(),
  showDownloadeButton: z.boolean().optional().default(false).optional(),
  Icon: z.custom<ReactNode>().optional(),
});

type ModalProps = z.infer<typeof modalSchema>;

export const StatusPopupModal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  showCloseButton = true,
  showDownloadeButton = false,
  children,
  Icon,
  className,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogOverlay className="bg-foreground/40 fixed inset-0 z-50" />
      <DialogContent
        showCloseButton={false}
        width="85vw"
        height="85vh"
        className={cn(
          "bg-secondary-foreground rounded-3xl p-0 animate-fade-in-up z-50 h-[85vh] w-[85vw]",
          "flex flex-col items-center text-center",
          className
        )}
      >
        {/* Accessible Title (required by Radix) */}
        {/* {title && (
          <DialogTitle className="text-xl font-semibold w-full text-center mb-3">
            {title}
          </DialogTitle>
        )}  */}
        <DialogTitle className={title ? "text-[24px] font-bold w-full text-left px-5 my-5 text-[#2B2B2B]" : undefined}>
            {title? title.length > 40? `${title.slice(0, 40)}...`: title: <VisuallyHidden>Modal</VisuallyHidden>}
        </DialogTitle>

        {/* Close Button (optional) */}
        {showDownloadeButton&&(
          <div className="absolute top-5 right-20">
            <Assets.downloadGray width={28} height ={28}
              onClick={onClose}
              className="cursor-pointer hover:scale-110 transition-transform"
            />
          </div>
        )
        }

        {showCloseButton && onClose && (
          <div className="absolute top-5 right-5">
            <Assets.CloseBtn
              onClick={onClose}
              className="cursor-pointer hover:scale-110 transition-transform"
            />
          </div>
        )}

        <div className="w-full flex flex-col items-center gap-2 overflow-auto">
          {Icon}
          {description && (
            <DialogDescription className="text-2xl text-foreground font-bold">
              {description}
            </DialogDescription>
          )}
          <div className="w-full">{children}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
