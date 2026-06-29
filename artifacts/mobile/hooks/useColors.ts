import colors from "@/constants/colors";

/**
 * Returns the dark design tokens — BuildOS is a dark-theme app.
 * Falls back to `light` if no `dark` key exists (should not happen).
 */
export function useColors() {
  const palette = colors.dark ?? colors.light;
  return { ...palette, radius: colors.radius };
}
