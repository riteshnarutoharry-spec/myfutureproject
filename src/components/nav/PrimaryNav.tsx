import clsx from "clsx";
import { z } from "zod";
import { ComponentType } from "react";

const IconSchema = z.custom<ComponentType<{ className?: string }>>();
export const NavSubItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  icon: IconSchema,
  textClass: z.string().optional(),
  secondary: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        icon: IconSchema,
        href: z.string().optional(),
        textClass: z.string().optional(),
      })
    )
    .optional(),
});
const PrimaryNavProps = z.object({
  items: z.array(NavSubItemSchema),
  active: z.string(),
  setActive: z.function().args(z.string()).returns(z.void()),
});
export const PrimaryNav = ({ items, active, setActive }: z.infer<typeof PrimaryNavProps>) => {
  return (
    <div className="w-[60px] bg-primary flex flex-col items-center justify-between pb-4 pt-2  h-full rounded-tl-lg rounded-bl-lg">
      <div className="flex flex-col gap-4 ">
        {items.map((item) => (
          <div
            key={item.id}
            onClick={() => setActive(item.id)}
            className={clsx(
              "text-primary-foreground w-15 rounded-l-xl flex flex-col items-center justify-center cursor-pointer transition px-2",
              active === item.id ? "bg-secondary py-4" : "py-2"
            )}
          >
            <item.icon
              className={clsx(
                active === item.id
                  ? "text-primary-foreground"
                  : "text-primary-foreground/70",
                item.textClass
              )}
            />

            {active === item.id && (
              <div className="mt-1 flex items-center justify-center h-15">
                <span className="text-xs rotate-[270deg] whitespace-nowrap leading-none">
                  {item.label}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom section */}
      {/* <div className="flex flex-col items-center gap-4 pb-4">
        <div className="w-10 h-10 rounded-full bg-[#FFE5CC] text-black flex items-center justify-center text-sm font-bold">
          V
        </div>
        <span className="text-white text-[10px] font-light">pharmarack</span>
      </div> */}
    </div>
  );
};
