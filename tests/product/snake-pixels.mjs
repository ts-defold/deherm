// A visual oracle for the authored Snake palette, independent of scene queries.
// Restrict it to the board so title/HUD colors cannot stand in for missing sprites.
export function countSnakeWorldPixels(pixels, width, height) {
  if (pixels.length !== width * height * 3) throw new Error("Decoded screenshot dimensions do not match its pixels");
  let snakePixels = 0;
  let foodPixels = 0;
  for (let y = Math.floor(height * 0.212); y < Math.floor(height * 0.834); y++) {
    for (let x = Math.floor(width * 0.25); x < Math.floor(width * 0.75); x++) {
      const offset = (y * width + x) * 3;
      const r = pixels[offset],
        g = pixels[offset + 1],
        b = pixels[offset + 2];
      if (g > 120 && g - r > 20 && g - b > 10) snakePixels++;
      if (r > 150 && r - g > 20 && r - b > 20) foodPixels++;
    }
  }
  return { snakePixels, foodPixels };
}
