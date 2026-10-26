/** 判断地图容器尺寸是否可以安全交给高德 SDK 处理。 */
export function isUsableMapSize(width, height) {
  return Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0
}
