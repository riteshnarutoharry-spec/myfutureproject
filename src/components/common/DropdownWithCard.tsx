import React, { useState, ReactNode, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';

interface DropdownWithCardProps {
  title?: string;
  linkageCount?: string;
  children: ReactNode;
  width?: string;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isActive?: boolean;
  selectedText?: string;
  classificationType?: string;
  customeStyle?: Record<string, any>;
  hideScrollbar?: boolean
}

const DropdownWithCard: React.FC<DropdownWithCardProps> = ({
  title,
  linkageCount,
  children,
  width = '100%',
  isOpen,
  setIsOpen,
  isActive = false,
  selectedText,
  classificationType,
  customeStyle,
  hideScrollbar = false
}) => {
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  }, [isOpen]);

  const containerWidth = useMemo(() => width, [width]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownRef.current) return;

    dropdownRef.current.style.setProperty(
      "--dropdown-top",
      `${dropdownPosition.top + 4}px`
    );

    dropdownRef.current.style.setProperty(
      "--dropdown-left",
      `${dropdownPosition.left}px`
    );

    dropdownRef.current.style.setProperty(
      "--dropdown-width",
      `${dropdownPosition.width}px`
    );
  }, [dropdownPosition]);


  return (
    <div className={`text-left w-[${containerWidth}]`}  >
      {title ? <h3 className="text-lg font-bold text-[#2B2B2B] mb-2 text-left">{title}</h3> : null}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full rounded-lg px-4 py-3 text-left ${isActive
          ? 'bg-[#F7941E]/5 border-2 border-[#F7941E]'
          : 'bg-white border-2 border-gray-300'
          }`}
      >
        <div className="flex justify-between items-center">
          <span className="text-sm font-bold text-[#2B2B2B]">
            {selectedText || `${linkageCount ? linkageCount : ''} ${selectedText}`}
          </span>
          <svg
            className={`w-4 h-4 text-gray-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {classificationType && isActive && (
        <p className="text-s text-[#777777] mt-1 text-left">
          Classification: <span className="text-[#2B2B2B] text-md">{classificationType}</span>
        </p>
      )}

      {/* Dropdown Menu - Rendered using Portal */}
      {isOpen && createPortal(
      <div
        ref={dropdownRef}
        className={`dropdown-position absolute z-[9999] pointer-events-auto bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto ${hideScrollbar ? 'hide-scrollbar' : ''}`}
      >
        {children}
      </div>,
        document.body
      )}
    </div>
  );
};

export default DropdownWithCard;