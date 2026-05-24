// eye99 - Virtual Try-On & Face Shape Finder Canvas Logic

// Global states for VTO
let vtoState = {
  canvas: null,
  ctx: null,
  faceImage: null,
  glassesImage: null,
  svgString: "",
  frameColor: "#000000",
  lensColor: "rgba(255,255,255,0.05)",
  lensOpacity: 0.1,
  
  // Try-on adjustments
  scale: 1.0,
  offsetX: 0,
  offsetY: 0,
  rotation: 0, // in degrees
  
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0
};

// Global states for Face Scanner
let scannerState = {
  canvas: null,
  ctx: null,
  animationFrameId: null,
  startTime: null,
  progress: 0,
  isScanning: false,
  scanLineY: 0,
  scanDirection: 1,
  onComplete: null,
  dots: [],
  selectedModel: null
};

// Helper: load image
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Initializes the Virtual Try-On Canvas
 */
export async function initVirtualTryOn(canvasElement, faceSrc, svgTemplate, frameColor, lensColor = "rgba(255,255,255,0.05)", lensOpacity = 0.1) {
  vtoState.canvas = canvasElement;
  vtoState.ctx = canvasElement.getContext('2d');
  vtoState.svgString = svgTemplate;
  vtoState.frameColor = frameColor;
  vtoState.lensColor = lensColor;
  vtoState.lensOpacity = lensOpacity;
  
  // Set canvas display size
  const dpr = window.devicePixelRatio || 1;
  const rect = canvasElement.getBoundingClientRect();
  canvasElement.width = rect.width * dpr;
  canvasElement.height = rect.height * dpr;
  vtoState.ctx.scale(dpr, dpr);
  
  // Load model face
  try {
    vtoState.faceImage = await loadImage(faceSrc);
    // Reset adjustments
    vtoState.scale = 1.0;
    vtoState.offsetX = 0;
    vtoState.offsetY = 0;
    vtoState.rotation = 0;
    
    await updateGlassesImage();
    renderVTO();
  } catch (error) {
    console.error("Failed to load VTO face assets:", error);
  }
}

/**
 * Updates the glasses color, lenses, or template and redraws
 */
export async function updateVTOAssets(svgTemplate, frameColor, lensColor, lensOpacity) {
  if (svgTemplate) vtoState.svgString = svgTemplate;
  if (frameColor) vtoState.frameColor = frameColor;
  if (lensColor) vtoState.lensColor = lensColor;
  if (lensOpacity !== undefined) vtoState.lensOpacity = lensOpacity;
  
  await updateGlassesImage();
  renderVTO();
}

/**
 * Adjust the try-on placement properties
 */
export function adjustVTO(action, step = 1) {
  switch (action) {
    case 'scale-up':
      vtoState.scale = Math.min(vtoState.scale + 0.05 * step, 2.0);
      break;
    case 'scale-down':
      vtoState.scale = Math.max(vtoState.scale - 0.05 * step, 0.5);
      break;
    case 'move-up':
      vtoState.offsetY -= 4 * step;
      break;
    case 'move-down':
      vtoState.offsetY += 4 * step;
      break;
    case 'move-left':
      vtoState.offsetX -= 4 * step;
      break;
    case 'move-right':
      vtoState.offsetX += 4 * step;
      break;
    case 'rotate-left':
      vtoState.rotation -= 2 * step;
      break;
    case 'rotate-right':
      vtoState.rotation += 2 * step;
      break;
    case 'reset':
      vtoState.scale = 1.0;
      vtoState.offsetX = 0;
      vtoState.offsetY = 0;
      vtoState.rotation = 0;
      break;
  }
  renderVTO();
}

/**
 * Renders the face and glasses overlay onto the canvas
 */
function renderVTO() {
  if (!vtoState.canvas || !vtoState.ctx || !vtoState.faceImage) return;
  
  const ctx = vtoState.ctx;
  const canvas = vtoState.canvas;
  const cw = canvas.width / (window.devicePixelRatio || 1);
  const ch = canvas.height / (window.devicePixelRatio || 1);
  
  ctx.clearRect(0, 0, cw, ch);
  
  // 1. Draw Face Image (Scale and Center)
  const faceRatio = vtoState.faceImage.width / vtoState.faceImage.height;
  const canvasRatio = cw / ch;
  
  let drawW, drawH, drawX, drawY;
  if (faceRatio > canvasRatio) {
    drawW = ch * faceRatio;
    drawH = ch;
    drawX = (cw - drawW) / 2;
    drawY = 0;
  } else {
    drawW = cw;
    drawH = cw / faceRatio;
    drawX = 0;
    drawY = (ch - drawH) / 2;
  }
  
  ctx.drawImage(vtoState.faceImage, drawX, drawY, drawW, drawH);
  
  // 2. Draw Glasses Overlay
  if (vtoState.glassesImage) {
    ctx.save();
    
    // Default position: Centered horizontally, at eye line (about 42% down the face image)
    const faceCenterY = drawY + drawH * 0.42;
    const faceCenterX = cw / 2;
    
    // Move to center of glasses placement (applying offsets)
    ctx.translate(faceCenterX + vtoState.offsetX, faceCenterY + vtoState.offsetY);
    ctx.rotate((vtoState.rotation * Math.PI) / 180);
    
    // Glasses base sizing: roughly 50% of the canvas width
    const glassesW = cw * 0.52 * vtoState.scale;
    const glassesH = (glassesW * 60) / 200; // Aspect ratio matching SVG viewBox (200x60)
    
    ctx.drawImage(vtoState.glassesImage, -glassesW / 2, -glassesH / 2, glassesW, glassesH);
    
    ctx.restore();
  }
}

/**
 * Converts the product SVG string into a canvas Image object
 */
function updateGlassesImage() {
  return new Promise((resolve) => {
    if (!vtoState.svgString) {
      vtoState.glassesImage = null;
      resolve();
      return;
    }
    
    // Inject variables into SVG string
    let svgContent = vtoState.svgString
      .replace(/currentColor/g, vtoState.frameColor)
      .replace(/lensColor/g, vtoState.lensColor)
      .replace(/lensOpacity/g, vtoState.lensOpacity);
      
    const svgBlob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const reader = new FileReader();
    
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        vtoState.glassesImage = img;
        resolve();
      };
      img.src = reader.result;
    };
    
    reader.readAsDataURL(svgBlob);
  });
}

/**
 * Custom file upload try-on handler
 */
export async function handleUserFaceUpload(file, canvasElement, svgTemplate, frameColor, lensColor, lensOpacity) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        await initVirtualTryOn(canvasElement, e.target.result, svgTemplate, frameColor, lensColor, lensOpacity);
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}


/* ==========================================================================
   Face Shape Scanner Simulation Logic
   ========================================================================== */

/**
 * Initialize Face Scanner Simulation
 */
export async function initFaceScanner(canvasElement, selectedModelUrl, onComplete) {
  scannerState.canvas = canvasElement;
  scannerState.ctx = canvasElement.getContext('2d');
  scannerState.onComplete = onComplete;
  scannerState.progress = 0;
  scannerState.isScanning = true;
  scannerState.scanLineY = 20;
  scannerState.scanDirection = 1;
  scannerState.startTime = Date.now();
  
  // Set canvas resolution
  const dpr = window.devicePixelRatio || 1;
  const rect = canvasElement.getBoundingClientRect();
  canvasElement.width = rect.width * dpr;
  canvasElement.height = rect.height * dpr;
  scannerState.ctx.scale(dpr, dpr);
  
  const cw = canvasElement.width / dpr;
  const ch = canvasElement.height / dpr;
  
  // Initialize scanning calibration points
  scannerState.dots = [
    { label: "Right Pupil", x: cw * 0.44, y: ch * 0.42, targetOpacity: 0, currentOpacity: 0 },
    { label: "Left Pupil", x: cw * 0.56, y: ch * 0.42, targetOpacity: 0, currentOpacity: 0 },
    { label: "Nose Bridge", x: cw * 0.5, y: ch * 0.46, targetOpacity: 0, currentOpacity: 0 },
    { label: "Right Cheek", x: cw * 0.35, y: ch * 0.52, targetOpacity: 0, currentOpacity: 0 },
    { label: "Left Cheek", x: cw * 0.65, y: ch * 0.52, targetOpacity: 0, currentOpacity: 0 },
    { label: "Chin Edge", x: cw * 0.5, y: ch * 0.72, targetOpacity: 0, currentOpacity: 0 },
    { label: "Brow Center", x: cw * 0.5, y: ch * 0.34, targetOpacity: 0, currentOpacity: 0 }
  ];
  
  try {
    scannerState.selectedModel = await loadImage(selectedModelUrl);
    // Start animation loop
    runScannerLoop();
  } catch (error) {
    console.error("Failed to load scanner model face:", error);
  }
}

/**
 * Terminate Face Scanner Loop
 */
export function stopFaceScanner() {
  scannerState.isScanning = false;
  if (scannerState.animationFrameId) {
    cancelAnimationFrame(scannerState.animationFrameId);
  }
}

/**
 * Scanner Loop Drawer
 */
function runScannerLoop() {
  if (!scannerState.isScanning || !scannerState.canvas || !scannerState.ctx) return;
  
  const ctx = scannerState.ctx;
  const canvas = scannerState.canvas;
  const cw = canvas.width / (window.devicePixelRatio || 1);
  const ch = canvas.height / (window.devicePixelRatio || 1);
  
  // Calculate Progress
  const duration = 4000; // 4 seconds scan
  const elapsed = Date.now() - scannerState.startTime;
  scannerState.progress = Math.min(elapsed / duration, 1.0);
  
  ctx.clearRect(0, 0, cw, ch);
  
  // 1. Draw Simulated Camera Frame (Model Image under low contrast filter)
  if (scannerState.selectedModel) {
    const faceRatio = scannerState.selectedModel.width / scannerState.selectedModel.height;
    const canvasRatio = cw / ch;
    
    let drawW, drawH, drawX, drawY;
    if (faceRatio > canvasRatio) {
      drawW = ch * faceRatio;
      drawH = ch;
      drawX = (cw - drawW) / 2;
      drawY = 0;
    } else {
      drawW = cw;
      drawH = cw / faceRatio;
      drawX = 0;
      drawY = (ch - drawH) / 2;
    }
    
    ctx.save();
    // Give camera look: slightly desaturated or blue-tinted
    ctx.drawImage(scannerState.selectedModel, drawX, drawY, drawW, drawH);
    ctx.fillStyle = "rgba(37, 99, 235, 0.15)"; // Blue overlay
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }
  
  // 2. Draw Camera Guidelines & Grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
  ctx.lineWidth = 1;
  // Grid lines
  for (let i = 1; i < 4; i++) {
    // vertical
    ctx.beginPath();
    ctx.moveTo(cw * 0.25 * i, 0);
    ctx.lineTo(cw * 0.25 * i, ch);
    ctx.stroke();
    // horizontal
    ctx.beginPath();
    ctx.moveTo(0, ch * 0.25 * i);
    ctx.lineTo(cw, ch * 0.25 * i);
    ctx.stroke();
  }
  
  // 3. Draw Corner Camera Brackets
  ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
  ctx.lineWidth = 2.5;
  const bSize = 20;
  const pad = 20;
  // Top-Left
  ctx.beginPath();
  ctx.moveTo(pad, pad + bSize); ctx.lineTo(pad, pad); ctx.lineTo(pad + bSize, pad);
  ctx.stroke();
  // Top-Right
  ctx.beginPath();
  ctx.moveTo(cw - pad - bSize, pad); ctx.lineTo(cw - pad, pad); ctx.lineTo(cw - pad, pad + bSize);
  ctx.stroke();
  // Bottom-Left
  ctx.beginPath();
  ctx.moveTo(pad, ch - pad - bSize); ctx.lineTo(pad, ch - pad); ctx.lineTo(pad + bSize, ch - pad);
  ctx.stroke();
  // Bottom-Right
  ctx.beginPath();
  ctx.moveTo(cw - pad - bSize, ch - pad); ctx.lineTo(cw - pad, ch - pad); ctx.lineTo(cw - pad, ch - pad - bSize);
  ctx.stroke();
  
  // 4. Update and Draw Scanline Laser Beam
  scannerState.scanLineY += 3.5 * scannerState.scanDirection;
  if (scannerState.scanLineY > ch - 40) {
    scannerState.scanDirection = -1;
  } else if (scannerState.scanLineY < 40) {
    scannerState.scanDirection = 1;
  }
  
  // Laser line shadow
  const grad = ctx.createLinearGradient(0, scannerState.scanLineY - 12, 0, scannerState.scanLineY + 12);
  grad.addColorStop(0, "rgba(37, 99, 235, 0)");
  grad.addColorStop(0.5, "rgba(37, 99, 235, 0.8)");
  grad.addColorStop(1, "rgba(37, 99, 235, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, scannerState.scanLineY - 12, cw, 24);
  
  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, scannerState.scanLineY);
  ctx.lineTo(cw, scannerState.scanLineY);
  ctx.stroke();
  
  // 5. Draw Calibration Dots as scanline passes them
  scannerState.dots.forEach((dot, index) => {
    // Dot opacity increases once the scan line passes it
    if (scannerState.progress > (index / scannerState.dots.length) * 0.7) {
      dot.targetOpacity = 1.0;
    }
    
    // Smooth transition
    dot.currentOpacity += (dot.targetOpacity - dot.currentOpacity) * 0.1;
    
    if (dot.currentOpacity > 0.05) {
      ctx.save();
      ctx.globalAlpha = dot.currentOpacity;
      
      // Draw pulsating outer circle
      const pulseSize = 6 + Math.sin(Date.now() / 150) * 3;
      ctx.strokeStyle = "#60a5fa";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, pulseSize, 0, Math.PI * 2);
      ctx.stroke();
      
      // Draw solid center dot
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath();
      ctx.arc(dot.x, dot.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw telemetry labels
      ctx.fillStyle = "#ffffff";
      ctx.font = "10px var(--font-body)";
      ctx.fillText(dot.label, dot.x + 8, dot.y + 3);
      
      ctx.restore();
    }
  });
  
  // 6. Draw Scanner Status & Progress Text
  ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
  ctx.fillRect(cw / 2 - 120, ch - 60, 240, 30);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 1;
  ctx.strokeRect(cw / 2 - 120, ch - 60, 240, 30);
  
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px var(--font-body)";
  ctx.textAlign = "center";
  const percent = Math.floor(scannerState.progress * 100);
  
  let statusText = "INITIALIZING FACIAL RECONSTRUCTION...";
  if (percent > 25) statusText = "CALIBRATING LANDMARKS...";
  if (percent > 50) statusText = "MEASURING FRAME PROPORTIONS...";
  if (percent > 80) statusText = "GENERATING SHAPE RECOMMENDATION...";
  if (percent >= 100) statusText = "SCAN COMPLETED!";
  
  ctx.fillText(`${statusText} (${percent}%)`, cw / 2, ch - 41);
  ctx.textAlign = "left"; // reset alignment
  
  // 7. Check if completed
  if (scannerState.progress >= 1.0) {
    stopFaceScanner();
    
    // Choose a random shape result
    const shapes = ['Round', 'Oval', 'Square', 'Heart'];
    const chosenShape = shapes[Math.floor(Math.random() * shapes.length)];
    
    // Slight delay before reporting completion for UI feedback
    setTimeout(() => {
      if (scannerState.onComplete) {
        scannerState.onComplete(chosenShape);
      }
    }, 500);
    return;
  }
  
  scannerState.animationFrameId = requestAnimationFrame(runScannerLoop);
}
