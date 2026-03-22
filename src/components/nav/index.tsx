"use client";

import { useEffect, useState } from "react";
import { PrimaryNav } from "./PrimaryNav";
import { SecondaryNav } from "./SecondaryNav";
import { Package, Lock, Menu, X } from "lucide-react";
import { Assets } from "../assets";
import { usePathname } from "next/navigation";
import { PERMISSIONS } from "@app/lib/middleware";

const NAV_STRUCTURE = [
  {
    id: "home",
    label: "Home",
    icon: Assets.Home,
    secondary: [{ id: "dashboard", label: "Dashboard", icon: Package, href: "#" }],
  },
  {
    id: "dashboard",
    label: "Principals",
    icon: Assets.Principals,
    secondary: [
      // {
      //   id: "products",
      //   label: "Products",
      //   icon: Assets.ProductsIcon,
      //   href: "/dashboard/products",
      //   permission: [PERMISSIONS.PRODUCT_SIDE_BAR],
      // },
      // {
      //   id: "orders",
      //   label: "Orders",
      //   icon: Assets.Orders,
      //   href: "/dashboard/orders",
      //   permission: [PERMISSIONS.ORDERS_SIDE_BAR],
      // },
      // { id: "invoices", label: "Invoices", icon: Assets.Invoices, href: "#" ,permission:[PERMISSIONS.PRODUCT_SIDE_BAR]},
      {
        id: "customer",
        label: "Customer",
        icon: Assets.Customer,
        href: "/dashboard/customer",
        permission: [PERMISSIONS.ONBOARDING_SIDE_BAR],
      },
      // {
      //   id: "cart",
      //   label: "Cart",
      //   icon: Assets.CartNav,
      //   href: "/dashboard/cart",
      //   permission: [PERMISSIONS.ORDERS_SIDE_BAR],
      // },
      // {
      //   id: "chargeback",
      //   label: "Chargeback",
      //   icon: Assets.Chargeback,
      //   href: "/dashboard/chargeback",
      //   permission: [PERMISSIONS.CHARGEBACK_SIDE_BAR],
      // },
      // {
      //   id: "netRate",
      //   label: "Net Rate",
      //   icon: Assets.NetRate,
      //   href: "/dashboard/netRate",
      //   permission: [PERMISSIONS.NETRATE_SIDE_BAR],
      // },
      // {
      //   id: "pricing",
      //   label: "Pricing",
      //   icon: Assets.Pricing,
      //   href: "/dashboard/pricing",
      //   permission: [PERMISSIONS.PRICING_SIDE_BAR],
      // },
      // {
      //   id: "distributor",
      //   label: "Distributors",
      //   icon: Assets.Distributors,
      //   href: "/dashboard/distributor",
      //   permission: [PERMISSIONS.DISTRIBUTOR_SIDE_BAR],
      // },
      // {
      //   id: "division",
      //   label: "Divisions",
      //   icon: Assets.Divisions,
      //   href: "/dashboard/division",
      //   permission: [PERMISSIONS.DIVISION_SIDE_BAR],
      // },
      // {
      //   id: "employee",
      //   label: "Field",
      //   icon: Assets.Field,
      //   href: "/dashboard/employee",
      //   // permission: [PERMISSIONS.FIELD_SIDE_BAR],
      // },
      { id: "logout", label: "Logout", icon: Assets.Field, href: "/logout" },
    ],
  },
  // {
  //   id: "shop",
  //   label: "Shop",
  //   icon: Assets.Shop,
  //   secondary: [],
  // },
  // {
  //   id: "files",
  //   label: "Files",
  //   icon: Assets.Files,
  //   secondary: [],
  // },
  {
    id: "settings",
    label: "Settings",
    icon: Assets.Settings,
    secondary: [
      { id: "password", label: "Password Change", icon: Lock, href: "#" },
      {
        id: "moduleConfig",
        label: "Module Config",
        icon: Assets.configSettings,
        href: "/settings/moduleConfig",
        permission: [PERMISSIONS.SETTINGS_MODULE_CONFIG_PAGE_VIEW],
      },
      {
        id: "configSettings",
        label: "Config",
        icon: Assets.configSettings,
        href: "/settings/configSettings",
        permission: [PERMISSIONS.SETTINGS_CONFIG_SETTING_PAGE_VIEW],
      },
      {
        id: "podExemption",
        label: "POD Exemption",
        icon: Assets.podExemption,
        href: "/settings/podExemption",
        permission: [PERMISSIONS.SETTINGS_POD_EXEMPTION_PAGE_VIEW],
      },
      { 
        id: "permissions", 
        label: "RBAC", 
        icon: Assets.RBAC, 
        href: "/settings/permissions",
        permission: [PERMISSIONS.SETTINGS_RBAC_PAGE_VIEW],
      },
    ],
  },
];

export const Sidebar = () => {
  const pathname = usePathname();
  const [active, setActive] = useState("dashboard");
  const [secondaryActive, setSecondaryActive] = useState("products");
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    const pathParts = pathname.split("/").filter(Boolean);
    if (pathname == "/dashboard") {
      setActive("home");
      setSecondaryActive("dashboard");
    } else if (pathParts[0]) {
      setActive(pathParts[0]);
      if (pathParts[1]) setSecondaryActive(pathParts[1]);
    }
  }, [pathname]);

  return (
    <>
      {/* Sidebar for desktop */}
      <div className="hidden md:flex h-screen fixed top-0 left-0 z-50 p-3">
        <PrimaryNav items={NAV_STRUCTURE} active={active} setActive={setActive} />
        <SecondaryNav
          items={NAV_STRUCTURE}
          active={active}
          secondaryActive={secondaryActive}
          setSecondaryActive={setSecondaryActive}
        />
      </div>

      {/* Sidebar for mobile */}
      {mobileOpen && (
        <div className="md:hidden fixed top-0 left-0 z-50 flex flex-col w-full bg-secondary h-screen">
          <div className="flex justify-between items-center px-4 py-3 border-b border-border">
            <Assets.SunLogo height={60} width={60} />
            <button onClick={() => setMobileOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex flex-grow overflow-auto">
            <PrimaryNav items={NAV_STRUCTURE} active={active} setActive={setActive} />
            <SecondaryNav
              items={NAV_STRUCTURE}
              active={active}
              secondaryActive={secondaryActive}
              setSecondaryActive={setSecondaryActive}
              onLinkClick={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Toggle button (mobile only) */}
      <div className="md:hidden p-4">
        <button onClick={() => setMobileOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </>
  );
};
