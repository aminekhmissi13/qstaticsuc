
import os

with open('app.js', 'r', encoding='utf-8') as f:
    content = f.read()

marker1 = '// ==================== Header Animation ===================='
marker2 = '// Draw data table'

idx1 = content.find(marker1)
if idx1 == -1:
    print(f"Marker 1 '{marker1}' not found")
    exit(1)

idx2 = content.find(marker2, idx1) # Find marker2 AFTER marker1
if idx2 == -1:
    # Try finding it globally just in case
    idx2 = content.find(marker2)
    if idx2 == -1:
        print(f"Marker 2 '{marker2}' not found")
        exit(1)
    # If found globally but before idx1, that's weird, but in our case the bad block is between valid code and valid code.
    # Wait, the valid code also has marker2? No, marker2 starts the valid code at the end.
    # The bad block contained a COPY of text that might contain marker2?
    # No, the bad block was: HeaderAnimation class ... then broken pie chart code.
    # The broken pie chart code ended with `}`. It did NOT contain `// Draw data table`.
    # So `// Draw data table` should logically appear AFTER the bad block.
    pass

# We want to keep everything before idx1
part1 = content[:idx1]

# We want to keep everything from idx2 onwards
part2 = content[idx2:]

# New class content
new_class = """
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
"""

# Construct final content
# part1 ends right before the bad block.
# part2 starts right after the bad block.
# We append new_class at the end of the file, not in the middle.

# Check if part2 ends with valid code.
# The original file ended with init().
# We want to insert the class code before init() or at the end.
# Since part2 contains drawDataTable and init(), we can just modify part2 or append to it.

# Actually, let's just assemble: part1 + part2 + new_class
# Wait, if we concat part1 + part2, we get back the state BEFORE the bad block insertion (roughly).
# Then we add the new class at the end.

final_content = part1 + part2 + "\n" + new_class

with open('app.js', 'w', encoding='utf-8') as f:
    f.write(final_content)
    print("Successfully rewritten app.js")

