/** WCAG relative luminance for opaque six-digit sRGB design tokens. */
export function contrastRatio(a: string, b: string) {
  const luminance = (hex: string) => {
    if (!/^#[a-f0-9]{6}$/i.test(hex))
      throw new Error("Expected opaque sRGB hex");
    const rgb = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  };
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
