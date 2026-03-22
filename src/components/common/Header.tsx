import { z } from "zod";
import { FC, ReactNode } from "react";
import Notification from "../notification/Notification";
import ViewProfile from "../profile/viewProfile";

const headerSchema = z.object({
  left: z.custom<ReactNode>(),
  right: z.custom<ReactNode>(),
  notification: z.boolean()?.optional(),
  profile: z.boolean()?.optional(),
  cart: z.boolean()?.optional(),
});

type HeaderProps = z.infer<typeof headerSchema>;

export const Header: FC<HeaderProps> = ({ left, right, notification, profile, cart }) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-5 py-4 bg-white rounded-md w-full">
      <div className="w-full sm:w-auto">{left}</div>
      <div className="w-full sm:w-auto flex flex-row gap-2">
        {right}
        {notification && <Notification />}
        {profile && <ViewProfile />}
      </div>
    </div>
  );
};
