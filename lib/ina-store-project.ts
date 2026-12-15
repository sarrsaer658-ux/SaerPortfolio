export const INA_STORE_LOGO_PATH = "/projects/ina-store-logo-white.png";

const LEGACY_INA_STORE_LOGO_URL = "https://near-tag-35187907.figma.site/ina-logo.png";

export function getInaStoreCoverImage(coverUrl?: string | null): string {
  return coverUrl && coverUrl !== LEGACY_INA_STORE_LOGO_URL ? coverUrl : INA_STORE_LOGO_PATH;
}
