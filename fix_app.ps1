$c = Get-Content 'app.js' -Raw
$idx1 = $c.IndexOf("// ==================== Header Animation ====================")
if ($idx1 -eq -1) { Write-Error "Start marker not found"; exit 1 }

$idx2 = $c.IndexOf("// Draw data table", $idx1)
if ($idx2 -eq -1) { Write-Error "End marker not found"; exit 1 }

$p1 = $c.Substring(0, $idx1)
$p2 = $c.Substring($idx2)

$newClass = @"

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
"@

$finalContent = $p1 + $p2 + $newClass
Set-Content 'app.js' -Value $finalContent
