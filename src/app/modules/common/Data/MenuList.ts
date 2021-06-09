export const HouseKeepingModuleMenu = [
  {
    name: 'menu 1',
    route: '/housekeeping',
    icon: 'ti-home',
    sub: [
      {
        name: 'Code Status',
        route: '/housekeeping/professional-code',
        sub: [
          {
            name: 'Professional Code',
            route: '/housekeeping/professional-code',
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

