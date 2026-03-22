
// Flexible Mock JSON data structure
export const mockData: any = {
  permissions: [
    {
      type: "page",
      level: "Listing Page",
      sections: [
        {
          type: "sections",
          level: "Draft",
          sections: {},
          allFunctionalities: [
            {
              id: 230,
              name: "edit_delete",
              slug: "ONBOARDING.LISTING_PAGE.DRAFT.EDIT_DELETE",
              isActive: true,
            },
            {
              id: 233,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.DRAFT.PAGE_VIEW",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Waiting for approval",
          sections: {},
          allFunctionalities: [
            {
              id: 109,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.WAITING_FOR_APPROVAL.PAGE_VIEW",
              isActive: true,
            },
            {
              id: 110,
              name: "approve_reject",
              slug: "ONBOARDING.LISTING_PAGE.WAITING_FOR_APPROVAL.APPROVE_REJECT",
              isActive: true,
            },
            {
              id: 111,
              name: "edit",
              slug: "ONBOARDING.LISTING_PAGE.WAITING_FOR_APPROVAL.EDIT",
              isActive: true,
            },
            {
              id: 234,
              name: "reassigned_edit",
              slug: "ONBOARDING.LISTING_PAGE.WAITING_FOR_APPROVAL.REASSIGNED_EDIT",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "All",
          sections: {},
          allFunctionalities: [
            {
              id: 100,
              name: "create_customer",
              slug: "ONBOARDING.LISTING_PAGE.ALL.CREATE_CUSTOMER",
              isActive: true,
            },
            {
              id: 101,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.ALL.PAGE_VIEW",
              isActive: true,
            },
            {
              id: 103,
              name: "onboard",
              slug: "ONBOARDING.LISTING_PAGE.ALL.ONBOARD",
              isActive: true,
            },
            { id: 104, name: "edit", slug: "ONBOARDING.LISTING_PAGE.ALL.EDIT", isActive: true },
            {
              id: 105,
              name: "approve_reject",
              slug: "ONBOARDING.LISTING_PAGE.ALL.APPROVE_REJECT",
              isActive: true,
            },
            {
              id: 224,
              name: "mr_group",
              slug: "ONBOARDING.LISTING_PAGE.ALL.MR_GROUP",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Rejected",
          sections: {},
          allFunctionalities: [
            {
              id: 112,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.REJECTED.PAGE_VIEW",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Unverified",
          sections: {},
          allFunctionalities: [
            {
              id: 106,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.UNVERIFIED.PAGE_VIEW",
              isActive: true,
            },
            {
              id: 235,
              name: "edit",
              slug: "ONBOARDING.LISTING_PAGE.UNVERIFIED.EDIT",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Not Onboarded",
          sections: {},
          allFunctionalities: [
            {
              id: 107,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.NOT_ONBOARDED.PAGE_VIEW",
              isActive: true,
            },
            {
              id: 108,
              name: "onboard",
              slug: "ONBOARDING.LISTING_PAGE.NOT_ONBOARDED.ONBOARD",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Send Back",
          sections: {},
          allFunctionalities: [
            {
              id: 229,
              name: "edit",
              slug: "ONBOARDING.LISTING_PAGE.SEND_BACK.EDIT",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Doctor Supply",
          sections: {},
          allFunctionalities: [
            {
              id: 114,
              name: "page_view",
              slug: "ONBOARDING.LISTING_PAGE.DOCTOR_SUPPLY.PAGE_VIEW",
              isActive: true,
            },
            {
              id: 115,
              name: "change_customer_group",
              slug: "ONBOARDING.LISTING_PAGE.DOCTOR_SUPPLY.CHANGE_CUSTOMER_GROUP",
              isActive: true,
            },
          ],
        },
      ],
      allFunctionalities: [
        {
          id: 114,
          name: "page_view",
          slug: "ONBOARDING.LISTING_PAGE.DOCTOR_SUPPLY.PAGE_VIEW",
          isActive: true,
        },
        {
          id: 115,
          name: "change_customer_group",
          slug: "ONBOARDING.LISTING_PAGE.DOCTOR_SUPPLY.CHANGE_CUSTOMER_GROUP",
          isActive: true,
        },
      ],
    },
    {
      type: "page",
      level: "Linkage Page",
      sections: [
        {
          type: "sections",
          level: "Customer Hierarchy",
          sections: [
            {
              type: "subsections",
              level: "Linked Hospital Linked Doctor Linked Pharmacy",
              sections: [],
              allFunctionalities: [
                {
                  id: 130,
                  name: "page_view",
                  slug: "ONBOARDING.LINKAGE_PAGE.CUSTOMER_HIERARCHY.LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY.PAGE_VIEW",
                  isActive: true,
                },
                {
                  id: 131,
                  name: "approve_reject",
                  slug: "ONBOARDING.LINKAGE_PAGE.CUSTOMER_HIERARCHY.LINKED_HOSPITAL_LINKED_DOCTOR_LINKED_PHARMACY.APPROVE_REJECT",
                  isActive: true,
                },
              ],
            },
          ],
          allFunctionalities: [],
        },
        {
          type: "sections",
          level: "Distributor",
          sections: [
            {
              type: "subsections",
              level: "All Distributor",
              sections: [],
              allFunctionalities: [
                {
                  id: 128,
                  name: "add",
                  slug: "ONBOARDING.LINKAGE_PAGE.DISTRIBUTOR.ALL_DISTRIBUTOR.ADD",
                  isActive: true,
                },
              ],
            },
            {
              type: "subsections",
              level: "Linked Distributor",
              sections: [],
              allFunctionalities: [
                {
                  id: 227,
                  name: "page_view",
                  slug: "ONBOARDING.LINKAGE_PAGE.DISTRIBUTOR.LINKED_DISTRIBUTOR.PAGE_VIEW",
                  isActive: true,
                },
              ],
            },
            {
              type: "subsections",
              level: "Preferred distributor",
              sections: [],
              allFunctionalities: [
                {
                  id: 126,
                  name: "search_and_add_distributor",
                  slug: "ONBOARDING.LINKAGE_PAGE.DISTRIBUTOR.PREFERRED_DISTRIBUTOR.SEARCH_AND_ADD_DISTRIBUTOR",
                  isActive: true,
                },
              ],
            },
          ],
          allFunctionalities: [],
        },
        {
          type: "sections",
          level: "Division",
          sections: [
            {
              type: "subsections",
              level: "open division",
              sections: [],
              allFunctionalities: [
                {
                  id: 231,
                  name: "open_division",
                  slug: "ONBOARDING.LINKAGE_PAGE.DIVISION.OPEN_DIVISION",
                  isActive: true,
                },
              ],
            },
            {
              type: "subsections",
              level: "requested divisions",
              sections: [],
              allFunctionalities: [
                {
                  id: 232,
                  name: "requested_division",
                  slug: "ONBOARDING.LINKAGE_PAGE.DIVISION.REQUESTED_DIVISION",
                  isActive: true,
                },
              ],
            },
          ],
          allFunctionalities: [
            {
              id: 121,
              name: "page_view",
              slug: "ONBOARDING.LINKAGE_PAGE.DIVISION.PAGE_VIEW",
              isActive: true,
            },
            {
              id: 122,
              name: "assign_to_instra",
              slug: "ONBOARDING.LINKAGE_PAGE.DIVISION.ASSIGN_TO_INSTRA",
              isActive: true,
            },
            {
              id: 123,
              name: "other_division_section",
              slug: "ONBOARDING.LINKAGE_PAGE.DIVISION.OTHER_DIVISION_SECTION",
              isActive: true,
            },
          ],
        },
        {
          type: "sections",
          level: "Field",
          sections: [
            {
              type: "subsections",
              level: "Preferred distributor",
              sections: [],
              allFunctionalities: [
                {
                  id: 125,
                  name: "page_view",
                  slug: "ONBOARDING.LINKAGE_PAGE.DISTRIBUTOR.PREFERRED_FIELD.PAGE_VIEW",
                  isActive: true,
                },
              ],
            },
          ],
          allFunctionalities: [
            {
              id: 129,
              name: "page_view",
              slug: "ONBOARDING.LINKAGE_PAGE.FIELD.PAGE_VIEW",
              isActive: true,
            },
          ],
        },
      ],
      allFunctionalities: [],
    },
    {
      type: "page",
      level: "Details Page",
      sections: {},
      allFunctionalities: [
        { id: 116, name: "page_view", slug: "ONBOARDING.DETAILS_PAGE.PAGE_VIEW", isActive: true },
        {
          id: 117,
          name: "approve_reject_send_back",
          slug: "ONBOARDING.DETAILS_PAGE.APPROVE_REJECT",
          isActive: true,
        },
        { id: 119, name: "comment", slug: "ONBOARDING.DETAILS_PAGE.COMMENT", isActive: true },
        {
          id: 120,
          name: "view_download_documents",
          slug: "ONBOARDING.DETAILS_PAGE.VIEW_DOWNLOAD_DOCUMENTS",
          isActive: true,
        },
      ],
    },
  ],
};