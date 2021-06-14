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
      },{
        name: 'sun menu 1',
        route: '/route',
        sub: []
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

