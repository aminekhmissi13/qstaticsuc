
import os

with open('app.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Find start of drawVerticalBarChartExport
idx = content.find('function drawVerticalBarChartExport')
if idx == -1:
    print("Could not find function")
    exit(1)

part1 = content[:idx]

rest = """function drawVerticalBarChartExport(ctx, offsetX, offsetY, width, height, colors, includeTitle) {
    const padding = 50;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2 - 60;

    // Draw title
    if (includeTitle) {
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 20px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.chartTitle, offsetX + width / 2, offsetY + 20);
    }

    // Calculate max value
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    const barWidth = chartWidth / state.dataPoints.length * 0.7;
    const barSpacing = chartWidth / state.dataPoints.length;

    // Draw axes
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(offsetX + padding, offsetY + padding + 20);
    ctx.lineTo(offsetX + padding, offsetY + height - padding - 20);
    ctx.lineTo(offsetX + width - padding, offsetY + height - padding - 20);
    ctx.stroke();

    // Draw Y-axis graduations (0%, 25%, 50%, 75%, 100%)
    ctx.fillStyle = '#000000';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) {
        const percentage = i * 25;
        const y = offsetY + height - padding - 20 - (chartHeight * i / 4);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(offsetX + padding, y);
        ctx.lineTo(offsetX + width - padding, y);
        ctx.stroke();

        // Draw label
        ctx.fillText(percentage + '%', offsetX + padding - 10, y);
    }

    // Draw bars
    state.dataPoints.forEach((point, index) => {
        const barHeight = (point.value / maxValue) * chartHeight;
        const x = offsetX + padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const y = offsetY + height - padding - 20 - barHeight;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        const color = colors[index % colors.length];
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, adjustColorBrightness(color, -20));

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top of bar
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(point.value.toFixed(0), x + barWidth / 2, y - 8);

        // Draw label
        ctx.fillStyle = '#000000';
        ctx.font = '11px Inter';
        ctx.fillText(point.label, x + barWidth / 2, offsetY + height - padding);
    });
}

// Export version of horizontal bar chart
function drawHorizontalBarChartExport(ctx, offsetX, offsetY, width, height, colors, includeTitle) {
    const padding = 50;
    const labelWidth = 70;
    const chartWidth = width - padding - labelWidth - 40;
    const chartHeight = height - padding * 2 - 40;

    // Draw title
    if (includeTitle) {
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 20px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.chartTitle, offsetX + width / 2, offsetY + 20);
    }

    // Calculate max value
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    const barHeight = chartHeight / state.dataPoints.length * 0.7;
    const barSpacing = chartHeight / state.dataPoints.length;

    // Draw bars
    state.dataPoints.forEach((point, index) => {
        const barWidth = (point.value / maxValue) * chartWidth;
        const x = offsetX + padding + labelWidth;
        const y = offsetY + padding + 20 + index * barSpacing + (barSpacing - barHeight) / 2;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
        const color = colors[index % colors.length];
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, adjustColorBrightness(color, -20));

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(point.value.toFixed(0), x + barWidth + 8, y + barHeight / 2 + 4);

        // Draw label
        ctx.fillStyle = '#000000';
        ctx.font = '11px Inter';
        ctx.textAlign = 'right';
        ctx.fillText(point.label, x - 10, y + barHeight / 2 + 4);
    });
}

// Export version of pie chart
function drawPieChartExport(ctx, offsetX, offsetY, width, height, colors, includeTitle) {
    const padding = 50;
    const centerX = offsetX + width / 2;
    const centerY = offsetY + (height - 40) / 2 + 20;
    const radius = Math.min(width, height - 40) / 2 - padding - 40;

    // Draw title
    if (includeTitle) {
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 20px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(state.chartTitle, centerX, offsetY + 20);
    }


    // Calculate total
    const total = state.dataPoints.reduce((sum, point) => sum + point.value, 0);

    // Draw slices
    let currentAngle = -Math.PI / 2;
    state.dataPoints.forEach((point, index) => {
        const sliceAngle = (point.value / total) * 2 * Math.PI;
        const color = colors[index % colors.length];

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();

        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, adjustColorBrightness(color, 20));
        gradient.addColorStop(1, color);

        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw border
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Draw percentage and label
        const midAngle = currentAngle + sliceAngle / 2;
        const labelRadius = radius * 0.7;
        const labelX = centerX + Math.cos(midAngle) * labelRadius;
        const labelY = centerY + Math.sin(midAngle) * labelRadius;

        const percentage = ((point.value / total) * 100).toFixed(1);

        if (includeTitle) {
            ctx.fillStyle = '#000000';
        } else {
            ctx.fillStyle = '#000000';
        }
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${percentage}%`, labelX, labelY - 10);
        ctx.font = '12px Inter';
        ctx.fillText(point.label, labelX, labelY + 10);

        currentAngle += sliceAngle;
    });

    // Draw legend
    drawLegend(exportCtx, width, height, colors);
}

// Draw data table
function drawDataTable(ctx, offsetX, offsetY, width, height, colors) {
    const padding = 20;
    const rowHeight = 35;

    // Draw title
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 20px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Data', offsetX + width / 2, offsetY + 20);

    // Draw table header
    const headerY = offsetY + 60;
    ctx.fillStyle = 'rgba(139, 92, 246, 0.2)';
    ctx.fillRect(offsetX + padding, headerY, width - padding * 2, rowHeight);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(offsetX + padding, headerY, width - padding * 2, rowHeight);

    ctx.fillStyle = '#000000';
    ctx.font = 'bold 13px Inter';
    ctx.textAlign = 'left';
    ctx.fillText('Label', offsetX + padding + 10, headerY + rowHeight / 2 + 5);
    ctx.textAlign = 'right';
    ctx.fillText('Value', offsetX + width - padding - 10, headerY + rowHeight / 2 + 5);

    // Draw table rows
    state.dataPoints.forEach((point, index) => {
        const rowY = headerY + (index + 1) * rowHeight;

        // Alternating row colors
        if (index % 2 === 0) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
            ctx.fillRect(offsetX + padding, rowY, width - padding * 2, rowHeight);
        }

        // Row border
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.strokeRect(offsetX + padding, rowY, width - padding * 2, rowHeight);

        // Color indicator
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(offsetX + padding + 5, rowY + 10, 15, 15);

        // Label
        ctx.fillStyle = '#000000';
        ctx.font = '12px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(point.label, offsetX + padding + 30, rowY + rowHeight / 2 + 4);

        // Value
        ctx.textAlign = 'right';
        ctx.font = 'bold 12px Inter';
        ctx.fillText(point.value.toFixed(0), offsetX + width - padding - 10, rowY + rowHeight / 2 + 4);
    });
}

// ==================== Header Animation ====================
class HeaderAnimation {
    constructor() {
        this.canvas = document.getElementById('header-animation');
        this.ctx = this.canvas.getContext('2d');
        this.width = 300;
        this.height = 100;
        this.particles = [];
        this.time = 0;
        
        this.resize();
        this.initParticles();
        this.animate();
        
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = this.width;
        this.canvas.height = this.height;
    }

    initParticles() {
        for (let i = 0; i < 30; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                radius: Math.random() * 2 + 1,
                speedX: Math.random() * 0.5 + 0.1,
                speedY: Math.random() * 0.2,
                offset: Math.random() * Math.PI * 2
            });
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.time += 0.01;

        // Draw connecting lines
        this.ctx.beginPath();
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 60) {
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                }
            }
        }
        this.ctx.stroke();

        // Update and draw particles
        this.particles.forEach(p => {
            // Move particles
            p.x += p.speedX;
            p.y += Math.sin(this.time + p.offset) * 0.5;

            // Reset position if out of bounds
            if (p.x > this.width + 10) p.x = -10;
            if (p.y > this.height + 10) p.y = -10;
            if (p.y < -10) p.y = this.height + 10;

            // Draw particle
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();
        });

        requestAnimationFrame(() => this.animate());
    }
}

// Initialize animation on load
document.addEventListener('DOMContentLoaded', () => {
    new HeaderAnimation();
});

// ==================== Start Application ====================
init();
"""

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(part1 + rest)
    print("Done")
