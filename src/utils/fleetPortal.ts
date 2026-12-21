export function fleetPortalBase(pathname: string) {
  return pathname.startsWith('/shipping-line') ? '/shipping-line/fleet' : '/fleet'
}
