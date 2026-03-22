import { useEffect, useRef, useState } from "react";
import { Assets } from "../assets";
import { SideBarModel } from "../common";
import NotificationDrawer from "./NotificationDrawer";



function Notification() {
    const [isOpen, setIsOpen] = useState(false);

    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    return (
        <div className="relative" ref={wrapperRef}>
            {/* Notification Button */}
            <button
                onClick={() => {
                    setIsOpen(!isOpen);
                }}
                className={`h-12 w-12 flex items-center justify-center rounded-full
          ${isOpen ? "bg-orange-50" : ""}`}
            >
                <Assets.Bell />
            </button>

            <SideBarModel
                isVisible={isOpen}
                customWith={"lg:w-[30%] md:w-[50%] sm:w-[100%]"}
                onClose={() => setIsOpen(false)}
                header={
                    <div>
                        <div className="text-[24px] font-bold">Feeds</div>
                    </div>
                }
                styles={{ headerBgColor: "card" }}
                content={<NotificationDrawer />}
                footer={null}
            />


        </div>
    );
}

export default Notification;
