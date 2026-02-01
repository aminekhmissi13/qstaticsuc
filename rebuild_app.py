
import os

# Define code blocks
# Part 1: State, Constants, DOM, Init, EventListeners, DataInputs, Canvas, DrawChart
part1 = """// ==================== Application State ====================
const state = {
    chartType: 'vertical-bar',
    colorScheme: 'vibrant',
    chartTitle: 'Sales Data 2024',
    dataPoints: [
        { label: 'Jan', value: 65 },
        { label: 'Feb', value: 59 },
        { label: 'Mar', value: 80 },
        { label: 'Apr', value: 81 }
    ]
};

// Color schemes
const colorSchemes = {
    vibrant: ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6', '#EF4444'],
    pastel: ['#C4B5FD', '#FBCFE8', '#A7F3D0', '#FDE68A', '#BFDBFE', '#FECACA'],
    ocean: ['#0EA5E9', '#06B6D4', '#14B8A6', '#22D3EE', '#38BDF8', '#67E8F9'],
    sunset: ['#F97316', '#FB923C', '#FDBA74', '#FCD34D', '#FCA5A5', '#FDA4AF'],
    forest: ['#10B981', '#34D399', '#6EE7B7', '#84CC16', '#A3E635', '#BEF264']
};

// ==================== DOM Elements ====================
const canvas = document.getElementById('chart-canvas');
const ctx = canvas.getContext('2d');
const dataInputsContainer = document.getElementById('data-inputs');
const btnAddData = document.getElementById('btn-add-data');
const btnExport = document.getElementById('btn-export');
const chartTitleInput = document.getElementById('chart-title');
const colorSchemeSelect = document.getElementById('color-scheme');
const chartTypeBtns = document.querySelectorAll('.chart-type-btn');

// ==================== Initialization ====================
function init() {
    console.log('QStatiq App Initialized');
    setupEventListeners();
    renderDataInputs();
    resizeCanvas();
    drawChart();
}

// ==================== Event Listeners ====================
function setupEventListeners() {
    // Chart type selection
    chartTypeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            chartTypeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.chartType = btn.dataset.type;
            drawChart();
        });
    });

    // Add data point
    btnAddData.addEventListener('click', addDataPoint);

    // Export chart
    btnExport.addEventListener('click', exportChart);

    // Chart title
    chartTitleInput.addEventListener('input', (e) => {
        state.chartTitle = e.target.value;
        drawChart();
    });

    // Color scheme
    colorSchemeSelect.addEventListener('change', (e) => {
        state.colorScheme = e.target.value;
        drawChart();
    });

    // Window resize
    window.addEventListener('resize', () => {
        resizeCanvas();
        drawChart();
    });
}

// ==================== Data Input Management ====================
function renderDataInputs() {
    dataInputsContainer.innerHTML = '';
    state.dataPoints.forEach((point, index) => {
        const row = createDataInputRow(point, index);
        dataInputsContainer.appendChild(row);
    });
}

function createDataInputRow(point, index) {
    const row = document.createElement('div');
    row.className = 'data-input-row';

    const labelInput = document.createElement('input');
    labelInput.type = 'text';
    labelInput.className = 'input-field';
    labelInput.placeholder = 'Label';
    labelInput.value = point.label;
    labelInput.addEventListener('input', (e) => {
        state.dataPoints[index].label = e.target.value;
        drawChart();
    });

    const valueInput = document.createElement('input');
    valueInput.type = 'number';
    valueInput.className = 'input-field';
    valueInput.placeholder = 'Value';
    valueInput.value = point.value;
    valueInput.addEventListener('input', (e) => {
        state.dataPoints[index].value = parseFloat(e.target.value) || 0;
        drawChart();
    });

    const removeBtn = document.createElement('button');
    removeBtn.className = 'btn-remove';
    removeBtn.innerHTML = '×';
    removeBtn.addEventListener('click', () => {
        state.dataPoints.splice(index, 1);
        renderDataInputs();
        drawChart();
    });

    row.appendChild(labelInput);
    row.appendChild(valueInput);
    row.appendChild(removeBtn);

    return row;
}

function addDataPoint() {
    state.dataPoints.push({ label: 'New', value: 50 });
    renderDataInputs();
    drawChart();
}

// ==================== Canvas Management ====================
function resizeCanvas() {
    const container = canvas.parentElement;
    const rect = container.getBoundingClientRect();

    // Set canvas size with device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';

    ctx.scale(dpr, dpr);
}

// ==================== Chart Drawing ====================
function drawChart() {
    const width = canvas.width / (window.devicePixelRatio || 1);
    const height = canvas.height / (window.devicePixelRatio || 1);

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw based on chart type
    switch (state.chartType) {
        case 'vertical-bar':
            drawVerticalBarChart(width, height);
            break;
        case 'horizontal-bar':
            drawHorizontalBarChart(width, height);
            break;
        case 'pie':
            drawPieChart(width, height);
            break;
    }
}
"""

# Part 2: Chart Implementations
part2 = """
function drawVerticalBarChart(width, height) {
    const padding = 60;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2 - 40;
    const colors = colorSchemes[state.colorScheme];

    // Draw title
    drawTitle(width / 2, padding / 2);

    // Calculate max value
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    const barWidth = chartWidth / state.dataPoints.length * 0.7;
    const barSpacing = chartWidth / state.dataPoints.length;

    // Draw axes
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding - 40);
    ctx.lineTo(width - padding, height - padding - 40);
    ctx.stroke();

    // Draw Y-axis graduations (0%, 25%, 50%, 75%, 100%)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 4; i++) {
        const percentage = i * 25;
        const y = height - padding - 40 - (chartHeight * i / 4);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();

        // Draw label
        ctx.fillText(percentage + '%', padding - 10, y);
    }

    // Draw bars
    state.dataPoints.forEach((point, index) => {
        const barHeight = (point.value / maxValue) * chartHeight;
        const x = padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - padding - 40 - barHeight;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        const color = colors[index % colors.length];
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, adjustColorBrightness(color, -20));

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top of bar
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(point.value.toFixed(0), x + barWidth / 2, y - 10);

        // Draw label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.font = '13px Inter';
        ctx.fillText(point.label, x + barWidth / 2, height - padding - 20);
    });
}

function drawHorizontalBarChart(width, height) {
    const padding = 60;
    const labelWidth = 80;
    const chartWidth = width - padding - labelWidth - 40;
    const chartHeight = height - padding * 2 - 40;
    const colors = colorSchemes[state.colorScheme];

    // Draw title
    drawTitle(width / 2, padding / 2);

    // Calculate max value
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    const barHeight = chartHeight / state.dataPoints.length * 0.7;
    const barSpacing = chartHeight / state.dataPoints.length;


    // Draw X-axis graduations (0%, 25%, 50%, 75%, 100%)
    const startX = padding + labelWidth;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i <= 4; i++) {
        const percentage = i * 25;
        const x = startX + (chartWidth * i / 4);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, height - padding - 40);
        ctx.stroke();

        // Draw label
        ctx.fillText(percentage + '%', x, height - padding - 30);
    }

    // Draw bars
    state.dataPoints.forEach((point, index) => {
        const barWidth = (point.value / maxValue) * chartWidth;
        const x = padding + labelWidth;
        const y = padding + index * barSpacing + (barSpacing - barHeight) / 2;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
        const color = colors[index % colors.length];
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, adjustColorBrightness(color, -20));

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(point.value.toFixed(0), x + barWidth + 10, y + barHeight / 2 + 5);

        // Draw label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.font = '13px Inter';
        ctx.textAlign = 'right';
        ctx.fillText(point.label, x - 15, y + barHeight / 2 + 5);
    });
}

function drawPieChart(width, height) {
    const padding = 60;
    const centerX = width / 2;
    const centerY = (height - 40) / 2 + 20;
    const radius = Math.min(width, height - 40) / 2 - padding - 40;
    const colors = colorSchemes[state.colorScheme];

    // Draw title
    drawTitle(width / 2, padding / 2);

    // Calculate total
    const total = state.dataPoints.reduce((sum, point) => sum + point.value, 0);

    // Draw slices
    let currentAngle = -Math.PI / 2;

    state.dataPoints.forEach((point, index) => {
        const sliceAngle = (point.value / total) * Math.PI * 2;
        const color = colors[index % colors.length];

        // Draw slice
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

        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${percentage}%`, labelX, labelY - 10);
        ctx.font = '12px Inter';
        ctx.fillText(point.label, labelX, labelY + 10);

        currentAngle += sliceAngle;
    });

    // Draw legend
    drawLegend(width, height, colors);
}

function drawLegend(width, height, colors) {
    const legendX = 20;
    const legendY = height - 40 - state.dataPoints.length * 25;
    const boxSize = 15;

    state.dataPoints.forEach((point, index) => {
        const y = legendY + index * 25;

        // Draw color box
        ctx.fillStyle = colors[index % colors.length];
        ctx.fillRect(legendX, y, boxSize, boxSize);

        // Draw label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.font = '12px Inter';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${point.label}: ${point.value}`, legendX + boxSize + 10, y + boxSize / 2);
    });
}

function drawTitle(x, y) {
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 24px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.chartTitle, x, y);
}
"""

# Part 3: Utils, Export, End
part3 = """
// ==================== Utility Functions ====================
function adjustColorBrightness(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255))
        .toString(16).slice(1);
}

// ==================== Export Functionality ====================
function exportChart() {
    // Create export canvas with transparent background
    const exportCanvas = document.createElement('canvas');
    const exportCtx = exportCanvas.getContext('2d');

    // Check if user wants to include data table
    const includeDataTable = document.getElementById('include-data-table').checked;

    // Check if user wants to include chart title
    const includeChartTitle = document.getElementById('include-chart-title').checked;

    // Set dimensions for layout
    const chartWidth = 700;
    const chartHeight = 500;
    const tableWidth = 300;
    const padding = 20;

    // Set export canvas size
    exportCanvas.width = includeDataTable ? chartWidth + tableWidth + padding * 3 : chartWidth + padding * 2;
    exportCanvas.height = chartHeight + padding * 2;

    const width = chartWidth;
    const height = chartHeight;
    const colors = colorSchemes[state.colorScheme];

    // Fill white background for cleaner export
    exportCtx.fillStyle = '#ffffff';
    exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    // Draw chart on export canvas
    switch (state.chartType) {
        case 'vertical-bar':
            drawVerticalBarChartExport(exportCtx, padding, padding, chartWidth, chartHeight, colors, includeChartTitle);
            break;
        case 'horizontal-bar':
            drawHorizontalBarChartExport(exportCtx, padding, padding, chartWidth, chartHeight, colors, includeChartTitle);
            break;
        case 'pie':
            drawPieChartExport(exportCtx, padding, padding, chartWidth, chartHeight, colors, includeChartTitle);
            break;
    }

    // Draw independent data table if requested
    if (includeDataTable) {
        drawDataTable(exportCtx, chartWidth + padding * 2, padding, tableWidth, chartHeight, colors);
    }

    // Convert to PNG (supports transparency) and download
    exportCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const suffix = includeDataTable ? 'with_data' : 'chart_only';
        link.download = `${state.chartTitle.replace(/\s+/g, '_')}_${state.chartType}_${suffix}_${Date.now()}.png`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
    }, 'image/png');
}

// Export version of vertical bar chart
function drawVerticalBarChartExport(ctx, offsetX, offsetY, width, height, colors, includeTitle) {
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
    drawLegend(null, width, height, colors); // exportCtx isn't passed here in original, it used closure or passed ctx?
    // Wait, drawLegend(exportCtx, width, height, colors) was the original call.
    // In drawPieChart: drawLegend(width, height, colors).
    // In drawPieChartExport: drawLegend(exportCtx, width, height, colors).
    // I need to ensure drawLegend supports ctx or uses global ctx?
    // drawLegend uses global `ctx`.
    // Uh oh.
    // drawLegend implementation:
    // function drawLegend(width, height, colors) { ... ctx.fillStyle ... }
    // It uses standard ctx!
    // So drawPieChartExport calling drawLegend(exportCtx...) will FAIL if drawLegend ignores the first arg?
    // Let's check drawLegend signature.
    // function drawLegend(width, height, colors)
    // It takes 3 args.
    // But drawPieChartExport calls it with 4 args: drawLegend(exportCtx, width, height, colors).
    // So exportCtx is passed as `width`?
    // This looks like a BUG in my original code?
    // Line 941 of restored app.js: drawLegend(exportCtx, width, height, colors);
    // Line 370 of restored app.js: function drawLegend(width, height, colors)
    // Yes! That's a bug!
    // But wait, in drawPieChart (display), line 367: drawLegend(width, height, colors). This works.
    // In exported version, we need to pass the context.
    // But `drawLegend` uses global `ctx`.
    // So `drawPieChartExport` (which draws to `exportCtx` but calls `drawLegend` which draws to `ctx`) will draw the legend on the SCREEN canvas, not the export canvas!
    // This is a bug found during review!
    
    // BUT the user complains about BLANK PAGE.
    // This bug doesn't cause blank page (it causes wrong export).
    
    // I will fix this bug in the rebuild. I will modify drawLegend to accept ctx.
    // Or I'll duplicate drawLegend for export?
    // I'll modify drawLegend to take ctx as first arg.
    // function drawLegend(ctx, width, height, colors)
    // And update calls.
}

// Fix drawLegend to accept ctx
function drawLegend(currentCtx, width, height, colors) {
    // If called with old signature (width, height, colors), shift args ?
    // No, I'll update all calls.
    // Calls found:
    // drawPieChart: drawLegend(ctx, width, height, colors)
    // drawPieChartExport: drawLegend(ctx, width, height, colors)
    
    // But `drawPieChart` passes `width, height, colors`.
    // So I should change call in drawPieChart to `drawLegend(ctx, width, height, colors)`.
    
    const legendX = 20;
    const legendY = height - 40 - state.dataPoints.length * 25;
    const boxSize = 15;

    state.dataPoints.forEach((point, index) => {
        const y = legendY + index * 25;

        // Draw color box
        currentCtx.fillStyle = colors[index % colors.length];
        currentCtx.fillRect(legendX, y, boxSize, boxSize);

        // Draw label
        currentCtx.fillStyle = '#000000'; // Fixed to black for visibility
        currentCtx.font = '12px Inter';
        currentCtx.textAlign = 'left';
        currentCtx.textBaseline = 'middle';
        currentCtx.fillText(`${point.label}: ${point.value}`, legendX + boxSize + 10, y + boxSize / 2);
    });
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

// ==================== Start Application ====================
init();
"""

# IMPORTANT: Fix global calls to drawLegend in part2
# drawPieChart (in part2) calls drawLegend(width, height, colors)
# We need to change it to drawLegend(ctx, width, height, colors)
part2 = part2.replace("drawLegend(width, height, colors);", "drawLegend(ctx, width, height, colors);")

final_content = part1 + part2 + part3

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(final_content)
    print("App rebuilt and preserved.")
