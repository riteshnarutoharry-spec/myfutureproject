import { useRouter } from "next/navigation";
import { useEffect } from "react";

export const UnAuth = ({ moduleName = "" }) => {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, []);

  return (
    <div className="flex h-screen items-center justify-center flex-col">
      <h1 className="text-2xl font-semibold text-red-500">Unauthorized Access</h1>
      <p className="text-gray-600">You don’t have permission to access {moduleName}.</p>
    </div>
  );
};

export const UnAuthComponent = ({ moduleName = "" }) => {
  return (
    <div className="flex h-full w-full items-center justify-center flex-col p-4 text-center gap-2">
      {/* <h1 className="font-semibold text-red-500 text-base sm:text-sm md:text-m lg:text-l">
        Unauthorized Access
      </h1>
      <p className="text-gray-600 text-xs sm:text-xs md:text-sm">
        You don’t have permission to access {moduleName}.
      </p> */}
    </div>
  );
};
