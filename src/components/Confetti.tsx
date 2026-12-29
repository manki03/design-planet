import { useEffect, useRef } from "react";

export function Confetti() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    const colors = ["#0c8057", "#16a36f", "#65d39d", "#9be7bf", "#e4fff0"];
    const particles = Array.from({ length: 180 }, () => ({
      x: Math.random() * innerWidth,
      y: -Math.random() * innerHeight * 0.45,
      vx: (Math.random() - 0.5) * 5,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 8 + 5,
      rotation: Math.random() * 6,
      spin: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    const resize = () => { element.width = innerWidth * devicePixelRatio; element.height = innerHeight * devicePixelRatio; context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); };
    resize();
    addEventListener("resize", resize);
    let frame = 0;
    const draw = () => {
      context.clearRect(0, 0, innerWidth, innerHeight);
      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.vx *= 0.998;
        particle.rotation += particle.spin;
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.58);
        context.restore();
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const timer = setTimeout(() => cancelAnimationFrame(frame), 3200);
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvas} className="confettiCanvas" aria-hidden="true" />;
}
