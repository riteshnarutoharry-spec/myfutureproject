import clsx from "clsx";
import Link from "next/link";
import { Assets } from "../assets";
import { z } from "zod";
import { ComponentType } from "react";
import { useAppSelector } from "@app/lib/rtk/hooks";
import { RootState } from "@app/lib/rtk/store";
import { useDispatch } from "react-redux";

const IconSchema = z.custom<ComponentType<{ className?: string }>>();

export const NavSubItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: IconSchema,
  secondary: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        icon: IconSchema,
        href: z.string().optional(),
        textClass: z.string().optional(),
        permission: z.array(z.string()).optional(),
      })
    )
    .optional(),
});

const SecondaryNavProps = z.object({
  items: z.array(NavSubItemSchema),
  active: z.string(),
  secondaryActive: z.string(),
  setSecondaryActive: z.function().args(z.string()).returns(z.void()),
  onLinkClick: z.function().args().returns(z.void()).optional(),
});

export const SecondaryNav = ({
  items,
  active,
  secondaryActive,
  setSecondaryActive,
  onLinkClick,
}: z.infer<typeof SecondaryNavProps>) => {
  const userPermissions = useAppSelector((state: RootState) => state.auth.permissions);

  const hasAnyPermission = (itemPermissions?: string[]) => {
    if (!itemPermissions?.length) return true;
    return itemPermissions.some((p) => userPermissions.includes(p));
  };
  const dispatch = useDispatch();
  const clearStateValues = () => {
  }

  const current = items.find((i) => i.id === active);
  if (!current?.secondary) return null;

  return (
    <div className="w-20 bg-secondary flex flex-col gap-0 h-full rounded-tr-lg rounded-br-lg overflow-auto hide-scrollbar">
      <div className="sticky top-0 z-10 flex justify-center items-center py-2 bg-secondary">
        <Assets.SunLogo className="block" height={80} width={80} />
      </div>

      <div className="flex flex-col gap-0">
        {current.secondary
          .filter((item: any) => hasAnyPermission(item.permission))
          .map((item) => (
            <Link
              key={item.id}
              href={item.href == "#" ? "/dashboard" : item.href ?? "#"}
              onClick={() => {
                setSecondaryActive(item.id);
                clearStateValues();
                if (onLinkClick) onLinkClick();
              }}
              className={clsx(
                "flex flex-col items-center justify-center gap-1 text-sm px-7 py-2",
                secondaryActive === item.id
                  ? "bg-secondary-sidebar-ring text-primary-foreground font-semibold hover:bg-warningLight"
                  : "text-primary-foreground/70 font-normal hover:bg-sidebar-ring",
                item.textClass
              )}
            >
              <item.icon
                className={clsx(
                  secondaryActive === item.id
                    ? "text-primary-foreground"
                    : "text-primary-foreground/70",
                  item.textClass
                )}
              />
              <span className={clsx("text-xs whitespace-wrap text-center", item.textClass)}>
                {item.label}
              </span>
            </Link>
          ))}
      </div>
    </div>
  );
};
