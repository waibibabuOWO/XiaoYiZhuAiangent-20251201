const { createCanvas } = require('canvas');

// 创建placeholder图像
const canvas = createCanvas(80, 80);
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#e0e0e0';
ctx.fillRect(0, 0, 80, 80);
ctx.fillStyle = '#9e9e9e';
ctx.font = '40px Arial';
ctx.textAlign = 'center';
ctx.fillText('?', 40, 50);

// 保存为PNG
const fs = require('fs');
const buffer = canvas.toBuffer('image/png');
fs.writeFileSync('f:/AGI/xiaoshou/src/assets/placeholder-80x80.png', buffer);

// 创建default-avatar图像
const avatarCanvas = createCanvas(80, 80);
const avatarCtx = avatarCanvas.getContext('2d');
avatarCtx.fillStyle = '#2196f3';
avatarCtx.beginPath();
avatarCtx.arc(40, 40, 35, 0, Math.PI * 2);
avatarCtx.fill();
avatarCtx.fillStyle = 'white';
avatarCtx.beginPath();
avatarCtx.arc(30, 35, 5, 0, Math.PI * 2);
avatarCtx.fill();
avatarCtx.beginPath();
avatarCtx.arc(50, 35, 5, 0, Math.PI * 2);
avatarCtx.fill();
avatarCtx.beginPath();
avatarCtx.moveTo(30, 50);
avatarCtx.quadraticCurveTo(40, 55, 50, 50);
avatarCtx.strokeStyle = 'white';
avatarCtx.lineWidth = 3;
avatarCtx.stroke();

// 保存为PNG
const avatarBuffer = avatarCanvas.toBuffer('image/png');
fs.writeFileSync('f:/AGI/xiaoshou/src/assets/avatars/default-avatar.png', avatarBuffer);

console.log('Images generated successfully!');