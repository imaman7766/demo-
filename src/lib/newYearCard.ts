export interface NewYearCardOptions {
  recipientName: string;
  senderName: string;
  year: string;
  wordOfYear: string;
  footerText?: string;
}

export function downloadNewYearCardPng({
  recipientName,
  senderName,
  year,
  wordOfYear,
  footerText,
}: NewYearCardOptions): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Obsidian gala backdrop
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.25,
    40,
    width * 0.5,
    height * 0.5,
    height * 0.8
  );
  bg.addColorStop(0, '#241a0f');
  bg.addColorStop(0.55, '#0e0b08');
  bg.addColorStop(1, '#040405');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle celebratory firework starbursts
  const bursts = [
    { x: 240, y: 260, r: 120 },
    { x: 840, y: 310, r: 105 },
    { x: 540, y: 1040, r: 90 },
  ];
  bursts.forEach((b) => {
    for (let i = 0; i < 24; i += 1) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(249,219,142,0.34)' : 'rgba(255,173,133,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x + Math.cos(angle) * 18, b.y + Math.sin(angle) * 18);
      ctx.lineTo(b.x + Math.cos(angle) * b.r, b.y + Math.sin(angle) * b.r);
      ctx.stroke();
    }
  });

  // Double champagne-gold border
  ctx.strokeStyle = 'rgba(249,219,142,0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, width - 112, height - 112);
  ctx.strokeStyle = 'rgba(249,219,142,0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(74, 74, width - 148, height - 148);

  ctx.textAlign = 'center';

  ctx.fillStyle = '#f2ce7e';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HAPPY NEW YEAR', width / 2, 340);

  const yearGrad = ctx.createLinearGradient(width / 2 - 220, 380, width / 2 + 220, 560);
  yearGrad.addColorStop(0, '#fce7b2');
  yearGrad.addColorStop(0.5, '#e5a948');
  yearGrad.addColorStop(1, '#fff5d6');
  ctx.fillStyle = yearGrad;
  ctx.font = '600 184px "Cinzel", Georgia, serif';
  ctx.fillText(year, width / 2, 540);

  // Hairline divider
  ctx.strokeStyle = 'rgba(249,219,142,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, 610);
  ctx.lineTo(width / 2 + 140, 610);
  ctx.stroke();

  ctx.fillStyle = '#c8bca6';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MY WORD FOR THE YEAR', width / 2, 700);

  ctx.fillStyle = '#fff6e0';
  ctx.font = '600 76px "Cinzel", Georgia, serif';
  ctx.fillText(wordOfYear.toUpperCase(), width / 2, 800);

  ctx.fillStyle = '#f2ce7e';
  ctx.font = 'italic 400 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    footerText || `For ${recipientName} · With love, ${senderName}`,
    width / 2,
    920
  );

  ctx.fillStyle = '#a89c86';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Cheers to brighter days ahead', width / 2, 1170);

  const link = document.createElement('a');
  const safeWord = (wordOfYear || '2027').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `happy-new-year-${year}-${safeWord}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
