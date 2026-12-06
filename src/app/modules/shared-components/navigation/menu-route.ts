/** Module number (as used by <app-main-wrapper [module]>) → first URL segment. */
export const MENU_MODULES: { id: string; name: string }[] = [
  { id: '1', name: 'accounting' },
  { id: '3', name: 'booth' },
  { id: '2', name: 'housekeeping' },
];

/**
 * Route of a menu item: the menu name turned into a URL (the old createRouteName, unchanged).
 * Shared by the left menu and the Special Function overview so both always open the same route.
 */
export function menuRouteName(module: any, nameString: any): string {
  const moduleName = MENU_MODULES.find((x) => x.id == module);
  if (nameString) {
    const routeString = nameString.replace(/\s+/g, '-').toLowerCase();
    const newrouteString = routeString
      .toString()
      .replace("user's", 'user')
      .replaceAll('/', '-')
      .replaceAll('&', 'and')
      .replaceAll('[', '')
      .replaceAll(']', '');
    return `/${moduleName.name}/` + newrouteString;
  } else {
    return '';
  }
}

/** Level-1 menu groups that also have an overview page (clicking the group opens it). */
const OVERVIEW_GROUPS: { module: string; name: string }[] = [{ module: '1', name: 'special function' }];

export function hasOverviewPage(module: any, menuName: any): boolean {
  const key = String(menuName ?? '').trim().toLowerCase();
  return OVERVIEW_GROUPS.some((g) => g.module == module && g.name === key);
}
