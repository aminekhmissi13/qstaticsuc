import { db, doc, onSnapshot } from './firebase-config.js?v=FIX';

// ==================== Application State ====================
const state = {
    chartType: 'vertical-bar',
    colorScheme: 'vibrant',
    chartTitle: 'Sales Data 2024',
    dataPoints: [
        { label: 'Jan', value: 65, customColor: null },
        { label: 'Feb', value: 59, customColor: null },
        { label: 'Mar', value: 80, customColor: null },
        { label: 'Apr', value: 81, customColor: null }
    ],
    displayMode: 'percentage', // 'percentage' or 'numeral'
    colorMode: 'multicolor', // 'multicolor', 'unicolor', 'signature'
    customColor: '#000000'
};

// Color schemes
const colorSchemes = {
    vibrant: ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6', '#EF4444'],
    pastel: ['#C4B5FD', '#FBCFE8', '#A7F3D0', '#FDE68A', '#BFDBFE', '#FECACA'],
    ocean: ['#0EA5E9', '#06B6D4', '#14B8A6', '#22D3EE', '#38BDF8', '#67E8F9'],
    sunset: ['#F97316', '#FB923C', '#FDBA74', '#FCD34D', '#FCA5A5', '#FDA4AF'],
    forest: ['#10B981', '#34D399', '#6EE7B7', '#84CC16', '#A3E635', '#BEF264']
};

function getChartColors(count) {
    let colors = [];

    if (state.colorMode === 'multicolor') {
        const scheme = colorSchemes[state.colorScheme];
        for (let i = 0; i < count; i++) {
            // Prioritize custom color, fallback to scheme
            const color = state.dataPoints[i]?.customColor || scheme[i % scheme.length];
            colors.push(color);
        }
    } else if (state.colorMode === 'unicolor') {
        // Unicolor Mode
        const baseColor = state.customColor;

        // Use single color for bars, but shades for pie
        if (state.chartType === 'pie') {
            for (let i = 0; i < count; i++) {
                // Generate shades by varying brightness
                // Simply lightening/darkening the base color
                const brightnessAdjustment = (i / (count - 1 || 1)) * 40 - 20; // -20 to +20
                colors.push(adjustColorBrightness(baseColor, brightnessAdjustment));
            }
        } else {
            for (let i = 0; i < count; i++) {
                colors.push(baseColor);
            }
        }
    } else if (state.colorMode === 'signature') {
        // Quirie Signature (Black Glass)
        // Dark grays and blacks with slight transparency
        for (let i = 0; i < count; i++) {
            if (state.chartType === 'pie') {
                // Different shades of dark/black for pie slices
                const val = Math.floor(20 + (i / count) * 40); // 20 to 60 (very dark gray)
                const hex = val.toString(16).padStart(2, '0');
                colors.push(`#${hex}${hex}${hex}`);
            } else {
                // Solid black/dark gray for all bars (or gradient handled in draw function)
                colors.push('#1a1a1a');
            }
        }
    }

    return colors;
}

// Helper function to get display value based on mode
function getDisplayValue(value) {
    if (state.displayMode === 'percentage') {
        const total = state.dataPoints.reduce((sum, point) => sum + point.value, 0);
        if (total === 0) return 0;
        return (value / total) * 100;
    }
    return value;
}

// Helper function to get display suffix
function getDisplaySuffix() {
    return state.displayMode === 'percentage' ? '%' : '';
}

// ==================== DOM Elements ====================
const canvas = document.getElementById('chart-canvas');
const ctx = canvas.getContext('2d');
const dataInputsContainer = document.getElementById('data-inputs');
const btnAddData = document.getElementById('btn-add-data');
const btnExport = document.getElementById('btn-export');
const chartTitleInput = document.getElementById('chart-title');
const colorSchemeSelect = document.getElementById('color-scheme');
const displayModeSelect = document.getElementById('display-mode');
const colorModeSelect = document.getElementById('color-mode');
const customColorInput = document.getElementById('custom-color');
const customColorValue = document.querySelector('.color-value');
const colorSchemeGroup = document.getElementById('color-scheme-group');
const customColorGroup = document.getElementById('custom-color-group');
const chartTypeBtns = document.querySelectorAll('.chart-type-btn');

// ==================== Initialization ====================
function init() {
    console.log('QStatiq App Initialized');
    setupEventListeners();
    renderDataInputs();
    resizeCanvas();
    drawChart();

    // Display username if logged in
    const authUser = JSON.parse(localStorage.getItem('user'));
    if (authUser) {
        document.getElementById('displayUsername').textContent = `Hello, ${authUser.username}`;
    }

    // Logout logic
    const logoutBtn = document.getElementById('btnLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }
    // Start Multi-session listener
    startSessionListener();
}

function startSessionListener() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || !user.username || !user.sessionId) {
        console.warn("Session listener not started: User data missing.");
        return;
    }

    // Use sessionStorage to track THIS tab's specific session
    // This prevents conflicts between tabs sharing localStorage
    if (!sessionStorage.getItem('tabSessionId')) {
        console.log("No tab-specific ID found. Initializing with:", user.sessionId);
        sessionStorage.setItem('tabSessionId', user.sessionId);
    }

    const localSessionId = sessionStorage.getItem('tabSessionId');
    console.log("Monitoring session for:", user.username, "Tab ID:", localSessionId);
    const userRef = doc(db, "users", user.username);

    // Listen for changes in the user's document
    onSnapshot(userRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            console.log("Session sync check. Firestore ID:", data.sessionId, "| Local Tab ID:", localSessionId);
            // Compare Firestore sessionId with THIS tab's sessionId
            if (data.sessionId && data.sessionId !== localSessionId) {
                console.error("CRITICAL: Session mismatch! Newer login detected elsewhere.");
                alert("This account is logged in from another tab or device. You will be redirected to the login page.");
                localStorage.removeItem('user');
                sessionStorage.removeItem('tabSessionId');
                window.location.href = 'login.html';
            }
        }
    });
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

    // Display mode
    displayModeSelect.addEventListener('change', (e) => {
        state.displayMode = e.target.value;
        renderDataInputs();
        drawChart();
    });

    // Color scheme
    colorSchemeSelect.addEventListener('change', (e) => {
        state.colorScheme = e.target.value;
        renderDataInputs();
        drawChart();
    });

    // Color Mode
    colorModeSelect.addEventListener('change', (e) => {
        state.colorMode = e.target.value;
        toggleColorControls();
        renderDataInputs();
        drawChart();
    });

    // Custom Color
    customColorInput.addEventListener('input', (e) => {
        state.customColor = e.target.value;
        customColorValue.textContent = e.target.value.toUpperCase();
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

    const labelInput = document.createElement('textarea');
    labelInput.className = 'input-field label-textarea';
    labelInput.placeholder = 'Label';
    labelInput.value = point.label;
    labelInput.rows = 1;
    labelInput.addEventListener('input', (e) => {
        state.dataPoints[index].label = e.target.value;
        // Auto-resize textarea based on content
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
        drawChart();
    });

    // Add Enter key handler for label input
    labelInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            // Enter without Shift: move to value input
            e.preventDefault();
            valueInput.focus();
        }
        // Shift+Enter: allow line break (default behavior)
    });

    const valueInput = document.createElement('input');
    valueInput.type = 'number';
    valueInput.className = 'input-field';
    valueInput.placeholder = state.displayMode === 'percentage' ? 'Value' : 'Value';
    valueInput.value = point.value;
    if (state.displayMode === 'percentage') {
        valueInput.min = '0';
        valueInput.step = '0.1';
    } else {
        valueInput.step = 'any';
    }
    valueInput.addEventListener('input', (e) => {
        state.dataPoints[index].value = parseFloat(e.target.value) || 0;
        drawChart();
    });

    // Add Enter key handler for value input
    valueInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            // Focus the next row's label input, or add a new row if this is the last one
            if (index < state.dataPoints.length - 1) {
                // Focus next row's label input
                const nextRow = dataInputsContainer.children[index + 1];
                if (nextRow) {
                    const nextLabelInput = nextRow.querySelector('input[type="text"]');
                    if (nextLabelInput) nextLabelInput.focus();
                }
            } else {
                // This is the last row, add a new data point
                addDataPoint();
                // Focus will be set after re-render
                setTimeout(() => {
                    const newRow = dataInputsContainer.children[state.dataPoints.length - 1];
                    if (newRow) {
                        const newLabelInput = newRow.querySelector('input[type="text"]');
                        if (newLabelInput) newLabelInput.focus();
                    }
                }, 0);
            }
        }
    });

    // Color picker (only show in multicolor mode)
    const colorPicker = document.createElement('input');
    colorPicker.type = 'color';
    colorPicker.className = 'color-picker-input';
    // Get current color from scheme or custom color
    const colors = getChartColors(state.dataPoints.length);
    colorPicker.value = point.customColor || colors[index % colors.length];
    colorPicker.addEventListener('input', (e) => {
        state.dataPoints[index].customColor = e.target.value;
        drawChart();
    });
    // Only show in multicolor mode
    if (state.colorMode !== 'multicolor') {
        colorPicker.style.display = 'none';
    }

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
    row.appendChild(colorPicker);
    row.appendChild(removeBtn);

    return row;
}

function addDataPoint() {
    state.dataPoints.push({ label: 'New', value: 50, customColor: null }); // Default 50%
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

function drawVerticalBarChart(width, height) {
    const padding = 60;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2 - 40;
    const colors = getChartColors(state.dataPoints.length);

    // Draw title
    drawTitle(width / 2, padding / 2);

    // Calculate max value and dynamic axis maximum
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    // Calculate display values to get the actual max displayed
    const displayValues = state.dataPoints.map(p => getDisplayValue(p.value));
    const maxDisplayValue = Math.max(...displayValues);
    // Set axis max to data max + 10%, capped at 100
    const axisMax = Math.min(100, Math.ceil((maxDisplayValue + 10) / 10) * 10);

    const barWidth = chartWidth / state.dataPoints.length * 0.7;
    const barSpacing = chartWidth / state.dataPoints.length;

    // Draw axes
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)'; // Darker for visibility
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, height - padding - 40);
    ctx.lineTo(width - padding, height - padding - 40);
    ctx.stroke();

    // Draw Y-axis graduations (dynamic based on axisMax)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const numGraduations = 4;
    for (let i = 0; i <= numGraduations; i++) {
        const percentage = (axisMax * i / numGraduations).toFixed(0);
        const y = height - padding - 40 - (chartHeight * i / numGraduations);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'; // Darker for visibility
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
        const displayValue = getDisplayValue(point.value);
        const barHeight = (displayValue / axisMax) * chartHeight; // Scale based on axisMax
        const x = padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const y = height - padding - 40 - barHeight;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        const color = colors[index % colors.length];

        if (state.colorMode === 'signature') {
            // Signature Mode: Enhanced Glass Effect
            gradient.addColorStop(0, 'rgba(60, 60, 60, 0.85)'); // Lighter top with transparency
            gradient.addColorStop(0.3, 'rgba(40, 40, 40, 0.9)'); // Subtle shine
            gradient.addColorStop(0.7, 'rgba(20, 20, 20, 0.95)'); // Darker middle
            gradient.addColorStop(1, 'rgba(10, 10, 10, 0.8)'); // Semi-transparent bottom
        } else {
            // Normal & Unicolor Modes
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, adjustColorBrightness(color, -20));
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top of bar
        const suffix = getDisplaySuffix();
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(displayValue.toFixed(1) + suffix, x + barWidth / 2, y - 10);

        // Draw label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.font = '13px Inter';
        drawMultilineText(ctx, point.label, x + barWidth / 2, height - padding - 20, 16, 'center', 'middle');
    });
}

function drawHorizontalBarChart(width, height) {
    const padding = 60;
    const labelWidth = 80;
    const chartWidth = width - padding - labelWidth - 40;
    const chartHeight = height - padding * 2 - 40;
    const colors = getChartColors(state.dataPoints.length);

    // Draw title
    drawTitle(width / 2, padding / 2);

    // Calculate max value and dynamic axis maximum
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    // Calculate display values to get the actual max displayed
    const displayValues = state.dataPoints.map(p => getDisplayValue(p.value));
    const maxDisplayValue = Math.max(...displayValues);
    // Set axis max to data max + 10%, capped at 100
    const axisMax = Math.min(100, Math.ceil((maxDisplayValue + 10) / 10) * 10);

    const barHeight = chartHeight / state.dataPoints.length * 0.7;
    const barSpacing = chartHeight / state.dataPoints.length;


    // Draw X-axis graduations (dynamic based on axisMax)
    const startX = padding + labelWidth;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const numGraduations = 4;
    for (let i = 0; i <= numGraduations; i++) {
        const percentage = (axisMax * i / numGraduations).toFixed(0);
        const x = startX + (chartWidth * i / numGraduations);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'; // Darker for visibility
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, height - padding - 40);
        ctx.stroke();

        // Draw label
        ctx.fillText(percentage + '%', x, height - padding - 30);
    }

    // Draw axes (Y-axis on left, X-axis on bottom)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Y-axis (vertical line on the left)
    ctx.moveTo(startX, padding);
    ctx.lineTo(startX, height - padding - 40);
    // X-axis (horizontal line at the bottom)
    ctx.lineTo(startX + chartWidth, height - padding - 40);
    ctx.stroke();

    // Draw bars
    state.dataPoints.forEach((point, index) => {
        const pointDisplayValue = getDisplayValue(point.value);
        const barWidth = (pointDisplayValue / axisMax) * chartWidth; // Scale based on axisMax
        const x = padding + labelWidth;
        const y = padding + index * barSpacing + (barSpacing - barHeight) / 2;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
        const color = colors[index % colors.length];

        if (state.colorMode === 'signature') {
            // Signature Mode: Enhanced Glass Effect
            gradient.addColorStop(0, 'rgba(60, 60, 60, 0.85)'); // Lighter left with transparency
            gradient.addColorStop(0.3, 'rgba(40, 40, 40, 0.9)'); // Subtle shine
            gradient.addColorStop(0.7, 'rgba(20, 20, 20, 0.95)'); // Darker middle
            gradient.addColorStop(1, 'rgba(10, 10, 10, 0.8)'); // Semi-transparent right
        } else {
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, adjustColorBrightness(color, -20));
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value
        const displayValue = getDisplayValue(point.value);
        const suffix = getDisplaySuffix();
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 14px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(displayValue.toFixed(1) + suffix, x + barWidth + 10, y + barHeight / 2 + 5);

        // Draw label
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.font = '13px Inter';
        drawMultilineText(ctx, point.label, x - 15, y + barHeight / 2 + 5, 16, 'right', 'middle');
    });
}

function drawPieChart(width, height) {
    const padding = 60;
    const centerX = width / 2;
    const centerY = (height - 40) / 2 + 20;
    const radius = Math.min(width, height - 40) / 2 - padding - 40;
    const colors = getChartColors(state.dataPoints.length);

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

        if (state.colorMode === 'signature') {
            // Signature Mode for Pie - Enhanced Glass Effect
            gradient.addColorStop(0, adjustColorBrightness(color, 80)); // Brighter center (glass shine)
            gradient.addColorStop(0.5, adjustColorBrightness(color, 30)); // Mid-tone
            gradient.addColorStop(1, color); // Darker edge
        } else {
            gradient.addColorStop(0, adjustColorBrightness(color, 20));
            gradient.addColorStop(1, color);
        }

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
        drawMultilineText(ctx, point.label, labelX, labelY + 10, 14, 'center', 'middle');

        currentAngle += sliceAngle;
    });

    // Draw legend
    drawLegend(ctx, width, height, colors);
}



function drawTitle(x, y) {
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 24px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.chartTitle, x, y);
}

// Helper function to draw multi-line text
function drawMultilineText(currentCtx, text, x, y, lineHeight, textAlign = 'center', textBaseline = 'middle') {
    const lines = text.split('\n');
    const totalHeight = (lines.length - 1) * lineHeight;

    // Adjust starting Y based on baseline
    let startY = y;
    if (textBaseline === 'middle') {
        startY = y - totalHeight / 2;
    } else if (textBaseline === 'bottom') {
        startY = y - totalHeight;
    }

    const originalBaseline = currentCtx.textBaseline;
    const originalAlign = currentCtx.textAlign;

    currentCtx.textAlign = textAlign;
    currentCtx.textBaseline = 'top';

    lines.forEach((line, index) => {
        currentCtx.fillText(line, x, startY + index * lineHeight);
    });

    // Restore original settings
    currentCtx.textBaseline = originalBaseline;
    currentCtx.textAlign = originalAlign;
}

function toggleColorControls() {
    if (state.colorMode === 'multicolor') {
        colorSchemeGroup.classList.remove('hidden');
        customColorGroup.classList.add('hidden');
    } else if (state.colorMode === 'unicolor') {
        colorSchemeGroup.classList.add('hidden');
        customColorGroup.classList.remove('hidden');
    } else {
        // Signature mode
        colorSchemeGroup.classList.add('hidden');
        customColorGroup.classList.add('hidden');
    }
}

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

    // Use 2x scaling for high-quality export
    const scale = 2;
    const canvasWidth = includeDataTable ? chartWidth + tableWidth + padding * 3 : chartWidth + padding * 2;
    const canvasHeight = chartHeight + padding * 2;

    // Set export canvas size with scaling
    exportCanvas.width = canvasWidth * scale;
    exportCanvas.height = canvasHeight * scale;

    // Scale the context for high-DPI rendering
    exportCtx.scale(scale, scale);

    const width = chartWidth;
    const height = chartHeight;
    const colors = getChartColors(state.dataPoints.length);

    // Fill white background for cleaner export
    exportCtx.fillStyle = '#ffffff';
    exportCtx.fillRect(0, 0, canvasWidth, canvasHeight);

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

    // Calculate max value and dynamic axis maximum
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    const displayValues = state.dataPoints.map(p => getDisplayValue(p.value));
    const maxDisplayValue = Math.max(...displayValues);
    const axisMax = Math.min(100, Math.ceil((maxDisplayValue + 10) / 10) * 10);

    const barWidth = chartWidth / state.dataPoints.length * 0.7;
    const barSpacing = chartWidth / state.dataPoints.length;

    // Draw axes
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)'; // Darker for visibility
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(offsetX + padding, offsetY + padding + 20);
    ctx.lineTo(offsetX + padding, offsetY + height - padding - 20);
    ctx.lineTo(offsetX + width - padding, offsetY + height - padding - 20);
    ctx.stroke();

    // Draw Y-axis graduations (dynamic)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const numGraduations = 4;
    for (let i = 0; i <= numGraduations; i++) {
        const percentage = (axisMax * i / numGraduations).toFixed(0);
        const y = offsetY + height - padding - 20 - (chartHeight * i / numGraduations);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)'; // Darker for visibility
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
        const pointDisplayValue = getDisplayValue(point.value);
        const barHeight = (pointDisplayValue / axisMax) * chartHeight;
        const x = offsetX + padding + index * barSpacing + (barSpacing - barWidth) / 2;
        const y = offsetY + height - padding - 20 - barHeight;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        const color = colors[index % colors.length];

        if (state.colorMode === 'signature') {
            // Signature Mode: Enhanced Glass Effect
            gradient.addColorStop(0, 'rgba(60, 60, 60, 0.85)');
            gradient.addColorStop(0.3, 'rgba(40, 40, 40, 0.9)');
            gradient.addColorStop(0.7, 'rgba(20, 20, 20, 0.95)');
            gradient.addColorStop(1, 'rgba(10, 10, 10, 0.8)');
        } else {
            // Normal & Unicolor Modes
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, adjustColorBrightness(color, -20));
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value on top of bar
        const displayValue = getDisplayValue(point.value);
        const suffix = getDisplaySuffix();
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(displayValue.toFixed(1) + suffix, x + barWidth / 2, y - 8);

        // Draw label
        ctx.fillStyle = '#000000';
        ctx.font = '11px Inter';
        drawMultilineText(ctx, point.label, x + barWidth / 2, offsetY + height - padding, 13, 'center', 'middle');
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

    // Calculate max value and dynamic axis maximum
    const maxValue = Math.max(...state.dataPoints.map(p => p.value));
    const displayValues = state.dataPoints.map(p => getDisplayValue(p.value));
    const maxDisplayValue = Math.max(...displayValues);
    const axisMax = Math.min(100, Math.ceil((maxDisplayValue + 10) / 10) * 10);

    const barHeight = chartHeight / state.dataPoints.length * 0.7;
    const barSpacing = chartHeight / state.dataPoints.length;

    // Draw X-axis graduations and axes (dynamic)
    const startX = offsetX + padding + labelWidth;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '11px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const numGraduations = 4;
    for (let i = 0; i <= numGraduations; i++) {
        const percentage = (axisMax * i / numGraduations).toFixed(0);
        const gridX = startX + (chartWidth * i / numGraduations);

        // Draw grid line
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gridX, offsetY + padding + 20);
        ctx.lineTo(gridX, offsetY + height - padding - 20);
        ctx.stroke();

        // Draw label
        ctx.fillText(percentage + '%', gridX, offsetY + height - padding - 10);
    }

    // Draw axes (Y-axis on left, X-axis on bottom)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(startX, offsetY + padding + 20);
    ctx.lineTo(startX, offsetY + height - padding - 20);
    ctx.lineTo(startX + chartWidth, offsetY + height - padding - 20);
    ctx.stroke();

    // Draw bars
    state.dataPoints.forEach((point, index) => {
        const pointDisplayValue = getDisplayValue(point.value);
        const barWidth = (pointDisplayValue / axisMax) * chartWidth;
        const x = offsetX + padding + labelWidth;
        const y = offsetY + padding + 20 + index * barSpacing + (barSpacing - barHeight) / 2;

        // Draw bar with gradient
        const gradient = ctx.createLinearGradient(x, y, x + barWidth, y);
        const color = colors[index % colors.length];

        if (state.colorMode === 'signature') {
            // Signature Mode: Enhanced Glass Effect
            gradient.addColorStop(0, 'rgba(60, 60, 60, 0.85)');
            gradient.addColorStop(0.3, 'rgba(40, 40, 40, 0.9)');
            gradient.addColorStop(0.7, 'rgba(20, 20, 20, 0.95)');
            gradient.addColorStop(1, 'rgba(10, 10, 10, 0.8)');
        } else {
            // Normal & Unicolor
            gradient.addColorStop(0, color);
            gradient.addColorStop(1, adjustColorBrightness(color, -20));
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw value
        const displayValue = getDisplayValue(point.value);
        const suffix = getDisplaySuffix();
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(displayValue.toFixed(1) + suffix, x + barWidth + 8, y + barHeight / 2 + 4);

        // Draw label
        ctx.fillStyle = '#000000';
        ctx.font = '11px Inter';
        drawMultilineText(ctx, point.label, x - 10, y + barHeight / 2 + 4, 13, 'right', 'middle');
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

        if (state.colorMode === 'signature') {
            gradient.addColorStop(0, adjustColorBrightness(color, 80));
            gradient.addColorStop(0.5, adjustColorBrightness(color, 30));
            gradient.addColorStop(1, color);
        } else {
            gradient.addColorStop(0, adjustColorBrightness(color, 20));
            gradient.addColorStop(1, color);
        }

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
        drawMultilineText(ctx, point.label, labelX, labelY + 10, 14, 'center', 'middle');

        currentAngle += sliceAngle;
    });

    // Draw legend
    drawLegend(ctx, width, height, colors);
}

// Fix drawLegend to accept ctx
function drawLegend(currentCtx, width, height, colors) {
    const legendX = 20;
    const legendY = height - 40 - state.dataPoints.length * 25;
    const boxSize = 15;

    state.dataPoints.forEach((point, index) => {
        const y = legendY + index * 25;

        // Draw color box
        currentCtx.fillStyle = colors[index % colors.length];
        currentCtx.fillRect(legendX, y, boxSize, boxSize);

        // Draw label
        const displayValue = getDisplayValue(point.value);
        const suffix = getDisplaySuffix();
        currentCtx.fillStyle = '#000000'; // Fixed to black for visibility
        currentCtx.font = '12px Inter';
        currentCtx.textAlign = 'left';
        currentCtx.textBaseline = 'middle';
        currentCtx.fillText(`${point.label}: ${displayValue.toFixed(1)}${suffix}`, legendX + boxSize + 10, y + boxSize / 2);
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
        const displayValue = getDisplayValue(point.value);
        const suffix = getDisplaySuffix();
        ctx.textAlign = 'right';
        ctx.font = 'bold 12px Inter';
        ctx.fillText(displayValue.toFixed(1) + suffix, offsetX + width - padding - 10, rowY + rowHeight / 2 + 4);
    });
}

// ==================== Start Application ====================
init();
