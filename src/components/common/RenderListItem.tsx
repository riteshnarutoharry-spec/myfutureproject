import { useState, useRef } from "react";
import { createPortal } from "react-dom";

interface RenderListItemsProps {
  listItems: any[];
  target?: string;
  theme?: any;
}

const RenderListItems: React.FC<RenderListItemsProps> = ({ listItems, target, theme }) => {
  const [openTooltip, setOpenTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const popupRef = useRef<HTMLDivElement>(null);

  const truthyItems = listItems.filter(Boolean);

  if (!truthyItems.length || truthyItems[0] == null) return <span>-</span>;

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltipPos({
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX,
    });
    setOpenTooltip(true);
  };

  const handleMouseLeave = () => {
    setOpenTooltip(false);
  };

  return (
    <div className="flex items-center">
      <span
        className={`text-[14px] mr-[3px] ${theme?.text?.primary ? `text-[${theme.text.primary}]` : "text-black"} ${theme?.fontConfig?.regular?.fontFamily ? `font-[${theme.fontConfig.regular.fontFamily}]` : ""}`}
      >
        {truthyItems[0]}
      </span>

      {truthyItems.length > 1 && (
        <div
          className="cursor-pointer"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <span
            className={`text-[13px] p-[3px] text-[#F7941E] underline decoration-[#F7941E] ${theme?.fontConfig?.regular?.fontFamily
              ? `font-[${theme.fontConfig.regular.fontFamily}]`
              : ""
              }`}
          >
            {`+ ${truthyItems.length - 1}`}
          </span>

          {openTooltip &&
            createPortal(
              <div
                //                 className={`absolute z-[420000] bg-[${theme?.menu?.background || "#fff"}] 
                // ${theme?.enableEdit ? "border-transparent" : "border-[#DFE0E0]"} border
                // shadow-[0_3px_6px_rgba(0,0,0,0.6)]
                // p-[8px] rounded-[8px] flex flex-col
                // max-w-[300px] max-h-[300px] overflow-scroll
                // top-[${tooltipPos.top}px] left-[${tooltipPos.left}px]`}
                className="overflow-y-auto"

                style={{
                  position: "absolute",
                  top: tooltipPos.top,
                  left: tooltipPos.left,
                  zIndex: 420000,
                  backgroundColor: theme?.menu?.background || "#fff",
                  border: `1px solid ${theme?.enableEdit ? "transparent" : "#DFE0E0"}`,
                  boxShadow: "0 3px 6px rgba(0,0,0,0.6)",
                  padding: 8,
                  borderRadius: 8,
                  display: "flex",
                  flexDirection: "column",
                  maxWidth: 300,
                  maxHeight: 300,
                }}
              >
                {truthyItems.map((x, index) => (
                  <span
                    key={index}
                    className={`text-[12px] mb-[4px] ${theme?.text?.primary ? `text-[${theme.text.primary}]` : "text-black"
                      } ${theme?.fontConfig?.regular?.fontFamily
                        ? `font-[${theme.fontConfig.regular.fontFamily}]`
                        : ""
                      }`}
                  >
                    {x}
                  </span>
                ))}
              </div>,
              document.body
            )}
        </div>
      )}
    </div>
  );
};

export default RenderListItems;
