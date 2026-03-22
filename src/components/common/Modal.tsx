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

const modalSchema = z.object({
  isOpen: z.boolean(),
  onClose: z.function().args().returns(z.void()).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  children: z.custom<ReactNode>(),
  className: z.string().optional(),
  showCloseButton: z.boolean().optional().default(true).optional(),
  Icon: z.custom<ReactNode>().optional(),
});

type ModalProps = z.infer<typeof modalSchema>;

export const PopupModal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  // showCloseButton = true,
  children,
  Icon,
  className,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogOverlay className="bg-foreground/40 fixed inset-0 z-60" />
      <DialogContent
        showCloseButton={false}
        className={cn(
          "bg-secondary-foreground rounded-3xl shadow-xl",
          "max-w-sm w-sm",
          "max-h-[90vh] overflow-y-auto",
          "p-6 animate-fade-in-up z-60",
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
        <DialogTitle className={title ? "text-xl font-semibold w-full text-center mb-3" : undefined}>
          {title || <VisuallyHidden>Modal</VisuallyHidden>}
        </DialogTitle>

        {/* Close Button (optional) */}
        {/* {showCloseButton && onClose && (
          <div className="absolute top-4 right-4">
            <Assets.CloseBtn
              onClick={onClose}
              className="cursor-pointer hover:scale-110 transition-transform"
            />
          </div>
        )} */}

        <div className="w-full flex flex-col items-center gap-2">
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
