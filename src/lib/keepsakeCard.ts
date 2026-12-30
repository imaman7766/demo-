export interface KeepsakeDetails {
  recipientName: string;
  senderName: string;
  dateLabel?: string;
}

export function downloadKeepsakePng({
  recipientName,
  senderName,
  dateLabel,
}: KeepsakeDetails): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Royal sapphire twilight gradient
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * 0.18,
    40,
    width * 0.5,
    height * 0.5,
    height * 0.78
  );
  bg.addColorStop(0, '#182b5c');
  bg.addColorStop(0.55, '#0b1530');
  bg.addColorStop(1, '#040916');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Warm lantern glow from bottom horizon
  const horizon = ctx.createRadialGradient(
    width * 0.5,
    height * 0.96,
    40,
    width * 0.5,
    height * 0.96,
    560
  );
  horizon.addColorStop(0, 'rgba(245,184,83,0.34)');
  horizon.addColorStop(1, 'rgba(245,184,83,0)');
  ctx.fillStyle = horizon;
  ctx.fillRect(0, 0, width, height);

  // Delicate floating golden stars
  for (let i = 0; i < 42; i += 1) {
    const x = ((i * 197 + 80) % (width - 120)) + 60;
    const y = ((i * 263 + 90) % (height - 200)) + 60;
    const r = i % 5 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,224,150,${0.25 + (i % 4) * 0.16})`;
    ctx.fill();
  }

  // Double gold foil border
  ctx.strokeStyle = 'rgba(245,197,107,0.62)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  ctx.strokeStyle = 'rgba(245,197,107,0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Glowing golden moon icon
  ctx.save();
  ctx.fillStyle = '#ffeab8';
  ctx.shadowColor = 'rgba(255,214,120,0.75)';
  ctx.shadowBlur = 32;
  ctx.beginPath();
  ctx.arc(width / 2, 238, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#12224a';
  ctx.beginPath();
  ctx.arc(width / 2 + 16, 224, 34, 0, Math.PI * 2);
  ctx.fill();

  const prettyDate =
    dateLabel ||
    new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

  ctx.textAlign = 'center';

  ctx.fillStyle = '#ffd98e';
  ctx.font = '500 24px "DM Sans", sans-serif';
  ctx.fillText('OFFICIAL KEEPSAKE', width / 2, 378);

  ctx.fillStyle = '#fffaf0';
  ctx.font = 'italic 600 84px "Playfair Display", Georgia, serif';
  ctx.fillText('She Said Yes', width / 2, 492);

  // Gold hairline divider
  ctx.strokeStyle = 'rgba(245,197,107,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, 560);
  ctx.lineTo(width / 2 + 140, 560);
  ctx.stroke();

  ctx.fillStyle = '#c9d4ee';
  ctx.font = '400 30px "DM Sans", sans-serif';
  ctx.fillText('Under a sky full of lanterns', width / 2, 646);

  ctx.fillStyle = '#ffd98e';
  ctx.font = 'italic 500 68px "Playfair Display", Georgia, serif';
  ctx.fillText(`${recipientName} & ${senderName}`, width / 2, 766);

  ctx.fillStyle = '#e6ecf9';
  ctx.font = 'italic 400 34px "Playfair Display", Georgia, serif';
  ctx.fillText('“My favorite forever starts tonight.”', width / 2, 876);

  // Golden seal emblem
  const sealGrad = ctx.createLinearGradient(width / 2 - 70, 960, width / 2 + 70, 1100);
  sealGrad.addColorStop(0, '#ffe8ad');
  sealGrad.addColorStop(0.5, '#eab14d');
  sealGrad.addColorStop(1, '#b5741d');
  ctx.fillStyle = sealGrad;
  ctx.beginPath();
  ctx.arc(width / 2, 1030, 68, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1c1306';
  ctx.font = 'italic 600 44px "Playfair Display", Georgia, serif';
  const mono = `${(senderName || 'A').charAt(0)}&${(recipientName || 'Y').charAt(0)}`.toUpperCase();
  ctx.fillText(mono, width / 2, 1046);

  ctx.fillStyle = '#b8c6e6';
  ctx.font = '500 26px "DM Sans", sans-serif';
  ctx.fillText(prettyDate, width / 2, 1184);

  const link = document.createElement('a');
  const safeName = (recipientName || 'forever').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.download = `she-said-yes-${safeName}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
