/** Module number (as used by <app-main-wrapper [module]>) → first URL segment. */
export const MENU_MODULES: { id: string; name: string }[] = [
  { id: '1', name: 'accounting' },
  { id: '3', name: 'booth' },
  { id: '2', name: 'housekeeping' },
  { id: '4', name: 'hr' },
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

/** URL segment of a menu name (the same conversion as menuRouteName, without the module). */
export function menuSlug(nameString: any): string {
  return String(nameString ?? '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase()
    .replace("user's", 'user')
    .replaceAll('/', '-')
    .replaceAll('&', 'and')
    .replaceAll('[', '')
    .replaceAll(']', '');
}

/**
 * Overview page of a level-1 menu group. Special Function keeps its own designed page at its old
 * route; every other group opens the generic overview at /<module>/menu/<group-slug>.
 */
export function overviewRoute(module: any, menuName: any): string {
  const key = String(menuName ?? '').trim().toLowerCase();
  if (module == '1' && key === 'special function') return menuRouteName(module, menuName);
  const moduleName = MENU_MODULES.find((x) => x.id == module);
  return moduleName ? `/${moduleName.name}/menu/${menuSlug(menuName)}` : '';
}
