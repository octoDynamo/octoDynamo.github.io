type Asks = { requestPermission?: () => Promise<PermissionState> };

/** Phones and tablets that can report how they are held. */
export const canTilt = () => window.matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window;

/** iPhones ask the visitor first, and only right after a tap. */
export async function askTilt() {
  const { requestPermission } = DeviceOrientationEvent as unknown as Asks;
  try {
    return !requestPermission || (await requestPermission.call(DeviceOrientationEvent)) === "granted";
  } catch {
    return false;
  }
}
