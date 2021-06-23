export const HouseKeepingModuleMenu = [
  {
    name: 'Code Setup',
    route: '/housekeeping',
    
    sub: [
      {
        name: 'Code Maintenance - System',
        route: '/housekeeping/professional-code',
        sub: [
          {
            name: 'Profession Code Maintenance',
            route: '/housekeeping/professional-code',
          },
          {
            name: 'Nationality Code Maintenance',
            route: '/housekeeping/nationality-code',
          }
        ]
      },
      {
        name: 'Code Maintenance - CS - General',
        route: '/route',
        sub: [
          {
            name: 'Account Status Maintenance',
            route: '/housekeeping/account-status',
          },
          {
            name: 'Transaction Type Maintenance',
            route: '/housekeeping/transaction-type',
          },
          {
            name: 'Nature Code Maintenance',
            route: '/housekeeping/nature-code',
          }
        ]
      },
      {
        name: 'Code Maintenance - CS - Loan',
        route: '/route',
        sub: [
          {
            name: 'Loan Security Code Maintenance',
            route: '/housekeeping/loan-security-code',
          }  
        ]
      }
    ]
  },
  {
    name: 'menu 2',
    route: '/route',
    icon: 'ti-home',
    sub: [
      {
        name: 'sun menu 1',
        route: '/route',
        sub: [
          {
            name: 'sun menu 1',
            route: '/route',
          }
        ]
      }
    ]
  },
]

export const AccountingModuleMenu = [
  {
    name: 'menu 1',
    route: '/route',
    sub: [
      {
        name: 'sun menu 1',
        route: '/route',
      }
    ]
  }
]

