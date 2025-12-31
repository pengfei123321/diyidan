document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const imageUpload = document.getElementById('imageUpload');
    const fileNameDisplay = document.getElementById('fileName');
    const sourceImage = document.getElementById('sourceImage');
    const previewCanvas = document.getElementById('previewCanvas');
    const ctx = previewCanvas.getContext('2d');
    
    // Inputs
    const subtitleHeightInput = document.getElementById('subtitleHeight');
    const fontSizeInput = document.getElementById('fontSize');
    const fontFamilyInput = document.getElementById('fontFamily');
    const fontColorInput = document.getElementById('fontColor');
    const outlineColorInput = document.getElementById('outlineColor');
    const subtitleTextInput = document.getElementById('subtitleText');
    
    // Buttons
    const generateBtn = document.getElementById('generateBtn');
    const saveBtn = document.getElementById('saveBtn');
    
    // Stats
    const generateCountDisplay = document.getElementById('generateCount');

    // State
    let isImageLoaded = false;
    let totalGenerations = parseInt(localStorage.getItem('generateCount') || '0');

    // Init UI
    generateCountDisplay.textContent = totalGenerations;

    // Handle File Upload
    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            fileNameDisplay.textContent = file.name;
            const reader = new FileReader();
            reader.onload = (event) => {
                sourceImage.src = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });

    sourceImage.onload = () => {
        isImageLoaded = true;
        generateImage(); // Auto generate when image loads
    };

    // Handle Generate Button
    generateBtn.addEventListener('click', () => {
        if (!isImageLoaded) {
            alert('请先上传图片');
            return;
        }
        generateImage();
        // Update Counter
        totalGenerations++;
        generateCountDisplay.textContent = totalGenerations;
        localStorage.setItem('generateCount', totalGenerations);
    });

    // Handle Save Button
    saveBtn.addEventListener('click', () => {
        if (!isImageLoaded) {
            alert('请先上传图片');
            return;
        }
        
        // Create download link
        const link = document.createElement('a');
        link.download = 'subtitle_image.png';
        link.href = previewCanvas.toDataURL('image/png');
        link.click();
    });

    function generateImage() {
        if (!isImageLoaded) return;

        const img = sourceImage;
        const text = subtitleTextInput.value;
        const lines = text.split('\n'); // Keep empty lines if any
        
        // Get Config
        const subtitleHeight = parseInt(subtitleHeightInput.value) || 40;
        const fontSize = parseInt(fontSizeInput.value) || 20;
        const fontFamily = fontFamilyInput.value;
        const fontColor = fontColorInput.value;
        const outlineColor = outlineColorInput.value;

        // Calculate Canvas Dimensions
        // Height = Image Height + (Number of extra lines * subtitle height)
        // First line is on the main image, so extra lines = lines.length - 1
        const extraLines = Math.max(0, lines.length - 1);
        const canvasWidth = img.width;
        const canvasHeight = img.height + (extraLines * subtitleHeight);

        previewCanvas.width = canvasWidth;
        previewCanvas.height = canvasHeight;

        // 1. Draw Original Image (Top Part)
        ctx.drawImage(img, 0, 0);

        // Configure Text Style
        ctx.font = `${fontSize}px ${fontFamily}`;
        ctx.fillStyle = fontColor;
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = 3; // Outline width
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 2. Draw First Line of Text (on the main image)
        if (lines.length > 0) {
            const textY = img.height - (subtitleHeight / 2);
            drawTextWithOutline(ctx, lines[0], canvasWidth / 2, textY);
        }

        // 3. Draw Subsequent Lines (Strips)
        for (let i = 1; i < lines.length; i++) {
            // Source: Bottom strip of original image
            const sx = 0;
            const sy = img.height - subtitleHeight;
            const sw = img.width;
            const sh = subtitleHeight;

            // Destination: Below the previous part
            const dx = 0;
            const dy = img.height + (i - 1) * subtitleHeight;
            const dw = sw;
            const dh = sh;

            // Draw the strip background
            ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

            // Draw the text
            const textY = dy + (subtitleHeight / 2);
            drawTextWithOutline(ctx, lines[i], canvasWidth / 2, textY);
        }

        // 4. Draw Watermark
        drawWatermark(ctx, canvasWidth, canvasHeight);
    }

    function drawTextWithOutline(ctx, text, x, y) {
        if (!text) return;
        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
    }

    function drawWatermark(ctx, width, height) {
        const text = '就你行';
        ctx.save();
        // Use a standard font for watermark to ensure it looks good
        ctx.font = 'bold 24px "Microsoft YaHei", "SimHei", sans-serif'; 
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        // Add shadow for better visibility
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // Draw at bottom right with some padding
        const padding = 20;
        ctx.fillText(text, width - padding, height - padding);
        ctx.restore();
    }
});
