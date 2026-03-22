import React, { useEffect, useState } from 'react';
import DropdownWithCard from './DropdownWithCard';
import { CustomerItem } from '@app/lib/services/api/userManagement/apiTypes';

interface ApprovalProgressionHeaderProps {
  parentName: string | undefined;
  parentType: string | undefined;
  stageId: string | undefined;
  triggerWorkflowApi: (value: any) => void;
  linkagesData: CustomerItem[];
}

interface Linkage {
  name: string;
  role: string;
  id: string;
}

const ApprovalProgressionHeader: React.FC<ApprovalProgressionHeaderProps> = ({
  parentName,
  parentType,
  stageId,
  triggerWorkflowApi,
  linkagesData
}) => {
  const [activeSection, setActiveSection] = useState<'customer' | 'linkage'>('customer');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedLinkage, setSelectedLinkage] = useState<CustomerItem | null>(null);

  const handleLinkageClick = (linkage: CustomerItem) => {
    setSelectedLinkage(linkage);
    setActiveSection('linkage');
    setIsDropdownOpen(false);
  };

  const LinkageCard = ({ linkage, showBorder }: { linkage: CustomerItem; showBorder: boolean }) => (
    <div
      className={`px-4 py-3 hover:bg-gray-50 cursor-pointer ${
        showBorder ? 'border-b border-gray-200' : ''
      }`}
      onClick={() => handleLinkageClick(linkage)}
    >
      <div className="flex justify-between items-start">
        <div>
          <div className="text-sm font-medium text-[#2B2B2B]">{linkage.customerName}</div>
          <div className="text-xs text-[#777777]">{linkage.customerType}</div>
        </div>
        {/* <div className="text-sm text-[#777777]">{linkage.stageCustomerId}</div> */}
      </div>
    </div>
  );

  useEffect(() => {
    if(!selectedLinkage) return
    triggerWorkflowApi(selectedLinkage?.stageCustomerId)
  }, [selectedLinkage])

  return (
    <div className="flex items-start gap-6 mb-6 text-left w-full">
      <button 
        className="text-left w-[35%]" 
        onClick={() => {
            if(activeSection === 'customer') return 
            setSelectedLinkage(null);
            triggerWorkflowApi(stageId);
            setActiveSection('customer')
        }
        }
      >
        <h3 className="text-lg font-bold text-[#2B2B2B] mb-2 text-left">Customer</h3>
        <div 
          className={`rounded-lg px-4 py-3 text-left cursor-pointer transition-all ${
            activeSection === 'customer'
              ? 'bg-[#F7941E]/5 border-2 border-[#F7941E]' 
              : 'bg-white border-2 border-gray-300'
          }`}
        >
          <div className="flex justify-between items-center">
            <span className="text-sm font-bold text-[#2B2B2B]">{parentName}</span>
          </div>
        </div>
        <p className="text-s text-[#777777] mt-1 text-left">
          Classification: <span className="text-[#2B2B2B] text-md">{parentType}</span>
        </p>
      </button>

      <DropdownWithCard 
        title={ "Linkages" }
        linkageCount={linkagesData?.length === 0 ? 'No' : `${linkagesData.length}`}
        width="35%"
        isOpen={isDropdownOpen}
        setIsOpen={(value) => {
            if (linkagesData?.length === 0) return;
            setIsDropdownOpen(value);
        }}
        isActive={activeSection === 'linkage'}
        selectedText={selectedLinkage?.customerName ? selectedLinkage?.customerName : linkagesData?.length > 1 ? `${linkagesData?.length} Linkages` : `${linkagesData?.length > 0 ? linkagesData?.length : 'No' } Linkage`}
        classificationType={selectedLinkage?.customerType}
      >
        {linkagesData.map((linkage, index) => (
          <LinkageCard 
            key={index}
            linkage={linkage}
            showBorder={index !== linkagesData.length - 1}
          />
        ))}
      </DropdownWithCard>
    </div>
  );
};

export default ApprovalProgressionHeader;