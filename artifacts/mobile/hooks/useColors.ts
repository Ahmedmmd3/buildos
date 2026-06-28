import colors from "@/constants/colors";

/**
 * Returns the dark design tokens — BuildOS is a dark-theme app.
 * Falls back to `light` if no `dark` key exists (should not happen).
 */
export function useColors() {
  const palette = "dark" in colors
    ? (colors as Record<string, typeof colors.light>).dark
    : colors.light;
  return { ...palette, radius: colors.radius };
}
