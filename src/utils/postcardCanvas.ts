import { PROMO_CODE } from '../data/menu';
import { getPostcardStamp, getPostcardTheme, type PostcardState } from './postcard';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function downloadPostcardPng(state: PostcardState): Promise<boolean> {
  const width = 1200;
  const height = 740;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const theme = getPostcardTheme(state.themeId);
  const stamp = getPostcardStamp(state.stampId);

  // Outer pine frame
  ctx.fillStyle = '#071611';
  ctx.fillRect(0, 0, width, height);

  // Inner parchment postcard card
  const cardX = 36;
  const cardY = 36;
  const cardW = width - 72;
  const cardH = height - 72;
  ctx.fillStyle = '#F7EFE0';
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Subtle gold inner border
  ctx.strokeStyle = '#C89F2D';
  ctx.lineWidth = 2;
  ctx.strokeRect(cardX + 12, cardY + 12, cardW - 24, cardH - 24);

  // Left artwork panel
  const photoX = cardX + 24;
  const photoY = cardY + 24;
  const photoW = 470;
  const photoH = cardH - 48;

  ctx.fillStyle = '#0B2018';
  ctx.fillRect(photoX, photoY, photoW, photoH);

  const img = await loadImage(theme.image);
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoX, photoY, photoW, photoH);
    ctx.clip();

    const imgRatio = img.width / img.height;
    const boxRatio = photoW / photoH;
    let drawW = photoW;
    let drawH = photoH;
    let offsetX = photoX;
    let offsetY = photoY;

    if (imgRatio > boxRatio) {
      drawW = photoH * imgRatio;
      offsetX = photoX - (drawW - photoW) / 2;
    } else {
      drawH = photoW / imgRatio;
      offsetY = photoY - (drawH - photoH) / 2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Warm dark bottom scrim on photo
    const grad = ctx.createLinearGradient(0, photoY + photoH - 170, 0, photoY + photoH);
    grad.addColorStop(0, 'rgba(6, 18, 14, 0)');
    grad.addColorStop(1, 'rgba(6, 18, 14, 0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.restore();
  }

  // Café caption on photo
  ctx.fillStyle = '#EBD07C';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MERRY CHRISTMAS CAFÉ · 24 EVERGREEN LANE', photoX + 24, photoY + photoH - 50);
  ctx.fillStyle = '#FBF7F0';
  ctx.font = 'italic 24px "Playfair Display", Georgia, serif';
  ctx.fillText(theme.label, photoX + 24, photoY + photoH - 22);

  // Right parchment message area
  const textX = photoX + photoW + 44;
  const textMaxW = cardX + cardW - textX - 42;

  // Postage Stamp top-right
  const stampX = cardX + cardW - 140;
  const stampY = cardY + 34;
  ctx.fillStyle = theme.ribbonHex;
  ctx.fillRect(stampX, stampY, 102, 114);
  ctx.strokeStyle = '#D9B54A';
  ctx.lineWidth = 2;
  ctx.strokeRect(stampX + 6, stampY + 6, 90, 102);

  ctx.fillStyle = '#FBF7F0';
  ctx.textAlign = 'center';
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('WINTER 2026', stampX + 51, stampY + 30);
  ctx.font = '700 26px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#EBD07C';
  ctx.fillText('25¢', stampX + 51, stampY + 66);
  ctx.fillStyle = '#F3EBDC';
  ctx.font = '500 10px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(stamp.label.toUpperCase().slice(0, 14), stampX + 51, stampY + 92);
  ctx.textAlign = 'left';

  // Postmark text
  ctx.fillStyle = '#705A34';
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(stamp.postmarkTitle, textX, cardY + 58);

  // Headline
  ctx.fillStyle = '#8F1D24';
  ctx.font = 'italic 600 32px "Playfair Display", Georgia, serif';
  const headlineLines = wrapCanvasText(ctx, state.headline, textMaxW - 110);
  let cursorY = cardY + 112;
  for (const line of headlineLines.slice(0, 2)) {
    ctx.fillText(line, textX, cursorY);
    cursorY += 38;
  }

  // Divider
  cursorY += 6;
  ctx.strokeStyle = 'rgba(200, 159, 45, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(textX, cursorY);
  ctx.lineTo(textX + textMaxW, cursorY);
  ctx.stroke();

  // Salutation
  cursorY += 42;
  ctx.fillStyle = '#13261E';
  ctx.font = '600 20px "Playfair Display", Georgia, serif';
  ctx.fillText(`Dear ${state.to.trim()},`, textX, cursorY);

  // Message body
  cursorY += 36;
  ctx.fillStyle = '#243B31';
  ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
  const msgLines = wrapCanvasText(ctx, state.message, textMaxW);
  for (const line of msgLines.slice(0, 6)) {
    ctx.fillText(line, textX, cursorY);
    cursorY += 30;
  }

  // Sign-off
  cursorY += 18;
  ctx.fillStyle = '#13261E';
  ctx.font = 'italic 600 21px "Playfair Display", Georgia, serif';
  ctx.fillText(`Warmly, ${state.from.trim()}`, textX, cursorY);

  // Optional MERRY20 footer strip
  if (state.includePromo) {
    const stripY = cardY + cardH - 86;
    ctx.fillStyle = '#0B2018';
    ctx.fillRect(textX, stripY, textMaxW, 52);
    ctx.strokeStyle = '#D9B54A';
    ctx.lineWidth = 1;
    ctx.strokeRect(textX, stripY, textMaxW, 52);

    ctx.fillStyle = '#EBD07C';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`HOLIDAY GIFT · USE CODE ${PROMO_CODE} FOR 20% OFF YOUR VISIT`, textX + 18, stripY + 31);
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'merry-christmas-cafe-postcard.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
