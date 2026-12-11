export function getReadableTextColor(
  hex: string,
): "#000000" | "#ffffff" {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return "#000000";
  }

  const channels = [1, 3, 5].map((index) => {
    const value =
      parseInt(hex.slice(index, index + 2), 16) / 255;

    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });

  const [red, green, blue] = channels;

  const luminance =
    0.2126 * red +
    0.7152 * green +
    0.0722 * blue;

  const whiteContrast = 1.05 / (luminance + 0.05);
  const blackContrast = (luminance + 0.05) / 0.05;

  return whiteContrast >= blackContrast
    ? "#ffffff"
    : "#000000";
}