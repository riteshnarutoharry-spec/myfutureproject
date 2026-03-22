import { useEffect, useRef, useState } from "react";
import { Assets } from "../assets";



function NotificationDrawer() {

    const wrapperRef = useRef<HTMLDivElement>(null);
    const data = [
        { category: 'order', id: 1, title: "John Doe", description: "Order #SUN-18300 - Submitted", date: "19 Dec, 20251", time: "10:45 AM" },
        { category: 'order', id: 2, title: "John Doe", description: "Order #SUN-18300 - Submitted", date: "19 Dec, 20251", time: "10:45 AM" },
        { category: 'order', id: 3, title: "John Doe", description: "Order #SUN-18300 - Submitted", date: "19 Dec, 20251", time: "10:45 AM" },
        { category: 'order', id: 4, title: "John Doe", description: "Order #SUN-18300 - Submitted", date: "19 Dec, 20251", time: "10:45 AM" },
        { category: 'order', id: 5, title: "John Doe", description: "Order #SUN-18300 - Submitted", date: "19 Dec, 20251", time: "10:45 AM" },
    ]
    return (
        <div className="relative m-4" ref={wrapperRef}>
            {data.map((item) => (
                <div
                    key={item.id}
                    className="flex w-full h-16  rounded-[10px] border border-[#EDEDED] mb-4 overflow-hidden"
                >
                    <div className="w-[10%] bg-[#F7941E]/15 flex items-center justify-center">
                        <Assets.NotificationsIcon />
                    </div>

                    <div className="bg-[#F7941E]/5 px-5 py-4 flex flex-col justify-center  w-[90%]">
                        <span className="text-[#777777] text-sm">{item?.date} &nbsp;|&nbsp; {item?.time} &nbsp;|&nbsp; {item?.title}</span>
                        <span className="text-[#2B2B2B] text-lg font-semibold">{item?.description} 
                            <button className="cursor-pointer transition-opacity duration-150 active:opacity-60 ml-3">
                                <span className="cursor-pointer border border-[#2B2B2B]/70 text-xs px-2 py-0.5 inline-block hover:bg-orange-100"> {item?.category?.toUpperCase()} </span>
                            </button>
                        </span>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default NotificationDrawer;
