"use client";
import { useEffect, useRef } from "react";
import type { Game } from "./catalog";
export function Arcade({ g, end }: { g: Game; end: (score: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const images = new Map(
      [g.hero, g.good, g.bad].filter(Boolean).map((s) => {
        const image = new Image();
        image.src = "/items/" + s.codePointAt(0)!.toString(16) + ".png";
        return [s, image];
      }),
    );
    const canvas = ref.current!,
      c = canvas.getContext("2d")!,
      mode = g.mode;
    const W = 720,
      H = 460,
      ground = 389;
    canvas.width = W * 2;
    canvas.height = H * 2;
    c.scale(2, 2);
    const run = ["run", "bike"].includes(mode),
      catcher = ["catch", "wind"].includes(mode),
      free = ["ice", "chase", "dive", "hop"].includes(mode),
      float = mode === "float";
    const colors =
      catcher || run || g.id === 17
        ? ["#48bff2", "#fef6ba", "#6ac464"]
        : g.id === 2
          ? ["#191044", "#6836b6", "#462486"]
          : ["#7062ed", "#b7e1ff", "#a699f6"];
    const grad = c.createLinearGradient(0, 0, 0, H);
    colors.forEach((s, i) => grad.addColorStop([0, 0.78, 1][i], s));
    let x = catcher || free ? 360 : 103,
      y = run || catcher ? ground : 230,
      tx = x,
      ty = y,
      vy = 0,
      vx = 0,
      t = 0,
      next = 0.4,
      score = 0,
      hp = 3,
      shield = 0,
      jumps = 0,
      held = false,
      frame = 0,
      last = performance.now(),
      stop = false;
    const keys = new Set<string>(),
      rand = Math.random,
      clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const objects: {
      x: number;
      y: number;
      dx: number;
      dy: number;
      bad: boolean;
      phase: number;
    }[] = [];
    const sparks: {
      x: number;
      y: number;
      v: number;
      u: number;
      life: number;
      hue: string;
    }[] = [];
    function move(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      tx = ((e.clientX - r.left) * W) / r.width;
      ty = ((e.clientY - r.top) * H) / r.height;
    }
    function jump() {
      held = true;
      if (run && jumps < (mode === "bike" ? 2 : 1)) {
        vy = -676;
        jumps++;
      }
    }
    function down(e: PointerEvent) {
      canvas.setPointerCapture(e.pointerId);
      move(e);
      jump();
    }
    function up() {
      held = false;
    }
    function key(e: KeyboardEvent) {
      if (e.code.startsWith("Arrow") || e.code === "Space") {
        e.preventDefault();
        keys.add(e.code);
        if (!e.repeat && ["Space", "ArrowUp"].includes(e.code)) jump();
      }
    }
    function release(e: KeyboardEvent) {
      keys.delete(e.code);
      up();
    }
    function circle(a: number, b: number, r: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(a, b, r, 0, Math.PI * 2);
      c.fill();
    }
    function sprite(
      s: string,
      a: number,
      b: number,
      size: number,
      angle = 0,
      flip = false,
    ) {
      c.save();
      c.translate(a, b);
      c.rotate(angle);
      if (flip) c.scale(-1, 1);
      c.shadowColor = "#29204855";
      c.shadowBlur = 13;
      c.shadowOffsetY = 7;
      c.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "white";
      const image = images.get(s);
      if (image?.naturalWidth)
        c.drawImage(image, -size / 2, -size / 2, size, size);
      else c.fillText(s, 0, 2);
      c.restore();
    }
    function draw(now: number) {
      if (stop) return;
      const dt = Math.min(0.035, (now - last) / 1000);
      last = now;
      t += dt;
      shield -= dt;
      c.fillStyle = grad;
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 35; i++) {
        let a = 800 - ((i * 123 + t * (12 + (i % 4) * 7)) % 900),
          b = 55 + ((i * 83) % 355);
        circle(a, b, 2 + (i % 3), "#ffffff70");
        if (i % 6 === 0 && g.id !== 2) {
          circle(a, b, 37, "#ffffff42");
          circle(a - 38, b + 12, 22, "#ffffff42");
          circle(a + 33, b + 7, 27, "#ffffff42");
        }
      }
      if (g.id === 2) {
        const px = 740 - ((t * 10) % 940);
        const planet = c.createRadialGradient(px - 25, 110, 6, px, 145, 73);
        planet.addColorStop(0, "#ffb9a4");
        planet.addColorStop(0.65, "#f092cb");
        planet.addColorStop(1, "#8541bf");
        c.fillStyle = planet;
        c.beginPath();
        c.arc(px, 145, 70, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.ellipse(px, 145, 108, 12, -0.4, 0, Math.PI);
        c.strokeStyle = "#ffca88bb";
        c.lineWidth = 11;
        c.stroke();
      } else if (mode === "pilot" || float) {
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 17; i++) {
            let a = 850 - ((i * 66 + 25 * t * (1 + j)) % 1090),
              b = 410 + 35 * j + 22 * Math.sin(i * 8);
            circle(
              a,
              b,
              63 + 12 * Math.sin(i),
              float ? (j ? "#4489ea" : "#8dedff") : j ? "#ecc4ff" : "#fff3fc",
            );
          }
      } else if (run || catcher || mode === "chase") {
        for (let i = 0; i < 10; i++) {
          const a = 930 - ((i * 130 + t * 20) % 1300);
          circle(
            a,
            475 + Math.sin(i * 6) * 53,
            165,
            i % 2 ? "#98dfbb" : "#9fe3ad",
          );
        }
        for (let i = 0; i < 7; i++) {
          const a = 970 - ((i * 185 + t * (run ? 99 : 10)) % 1295);
          c.fillStyle = "#917049";
          c.fillRect(a - 11, 335, 22, 130);
          circle(a, 310, 64, "#54b971");
          circle(a - 30, 290, 45, "#7dd46b");
          circle(a + 19, 266, 42, "#95e76e");
          circle(a + 25, 260, 23, "#b4ef81");
        }
      }
      if (run || catcher) {
        c.fillStyle = "#64bf65";
        c.fillRect(0, 418, W, 50);
        for (let i = 0; i < 24; i++)
          circle(758 - ((i * 35 + t * 200) % 820), 436, 17, "#92e779");
      }
      const axis = (a: string, b: string) =>
        Number(keys.has("Arrow" + a)) - Number(keys.has("Arrow" + b));
      if (mode === "hop") {
        if (Math.hypot(tx - x, ty - y) > 20) {
          x += clamp(tx - x, -110, 110) * dt * 8;
          y += clamp(ty - y, -110, 110) * dt * 8;
        }
      }
      if (axis("Right", "Left")) tx = x + axis("Right", "Left") * 90;
      if (axis("Down", "Up")) ty = y + axis("Down", "Up") * 90;
      if (run) {
        vy += 1570 * dt;
        y += vy * dt;
        if (y >= ground) {
          y = ground;
          jumps = 0;
          vy = 0;
        }
      } else if (float) {
        vy = clamp(vy + (held ? -1050 : 820) * dt, -405, 405);
        y += vy * dt;
        if (y > 420 || y < 72) vy = 0;
      } else if (mode === "ice") {
        vx += ((tx - x) * 18 - vx * 4) * dt;
        vy += ((ty - y) * 18 - vy * 4) * dt;
        x += vx * dt;
        y += vy * dt;
      } else {
        if (free || catcher) x += clamp(tx - x, -80, 80) * dt * 7;
        if (!catcher) y += clamp(ty - y, -82, 82) * dt * 7;
        if (mode === "dive") y += Math.sin(t * 4) * dt * 120;
      }
      x = clamp(x, 34, 686);
      y = clamp(y, 72, 424);
      if (t > next) {
        const speed = 190 + 5 * t;
        next = t + (run ? 1.12 : free ? 0.75 : 0.81);
        let bad = rand() < 0.31 && t > 2;
        const o = {
          x: 766,
          y: 95 + rand() * 298,
          dx: -speed,
          dy: 0,
          bad,
          phase: t,
        };
        if (catcher) {
          o.x = 60 + rand() * 600;
          o.y = -25;
          o.dx = 0;
          o.dy = speed * 0.82;
        }
        if (run) o.y = bad ? ground : rand() < 0.45 ? ground : 260;
        if (free) {
          o.dx = 0;
          o.x = 50 + rand() * 620;
          if (Math.hypot(o.x - x, o.y - y) < 110) o.x = x < 360 ? 625 : 90;
          if (mode === "chase") o.dx = (o.x < 360 ? 1 : -1) * 110;
        }
        objects.push(o);
      }
      for (let i = objects.length - 1; i >= 0; i--) {
        const o = objects[i],
          age = t - o.phase;
        o.x += o.dx * dt;
        o.y += o.dy * dt;
        if (mode === "wind") o.x += Math.sin(age * 4) * dt * 125;
        if (mode === "pilot" || mode === "chase")
          o.y += Math.sin(age * 4) * dt * 84;
        if (Math.hypot(o.x - x, o.y - y) < 47) {
          if (o.bad) {
            if (shield <= 0) {
              hp--;
              shield = 1.2;
            }
          } else score++;
          for (let j = 0; j < 13; j++)
            sparks.push({
              x: o.x,
              y: o.y,
              v: rand() * 340 - 170,
              u: rand() * 320 - 200,
              life: 0.45,
              hue: o.bad ? "#ff6978" : "#ffed70",
            });
          objects.splice(i, 1);
          continue;
        }
        if (
          o.x < -40 ||
          o.y > 510 ||
          (free && age > (mode === "hop" ? 1.65 : 3.2))
        ) {
          objects.splice(i, 1);
          continue;
        }
        circle(o.x, o.y, 26, o.bad ? "#ff637971" : "#ffffff70");
        sprite(o.bad ? g.bad : g.good, o.x, o.y, 44, Math.sin(age * 5) * 0.15);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.v * dt;
        p.y += p.u * dt;
        p.u += 400 * dt;
        p.life -= dt;
        if (p.life <= 0) sparks.splice(i, 1);
        else circle(p.x, p.y, 10 * p.life, p.hue);
      }
      if (shield <= 0 || Math.sin(t * 32) > 0) {
        circle(x, y, 33, "#ffffff66");
        sprite(
          g.hero,
          x,
          y,
          mode === "pilot" ? 94 : 76,
          mode === "pilot" || mode === "fly"
            ? Math.max(-0.28, Math.min(0.28, (ty - y) / 230))
            : run && jumps
              ? -0.3
              : Math.sin(t * 6) * 0.09,
        );
      }
      c.fillStyle = "#20144999";
      c.fillRect(0, 0, W, 47);
      c.fillStyle = "white";
      c.font = "bold 23px sans-serif";
      c.fillText("★  " + score, 24, 31);
      c.fillText(Math.ceil(35 - t) + " с", 335, 31);
      c.fillStyle = "#ffacbe";
      c.fillText("♥ ".repeat(hp), 600, 31);
      if (hp === 0 || t >= 35) {
        stop = true;
        end(score);
      } else frame = requestAnimationFrame(draw);
    }
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", release);
    frame = requestAnimationFrame(draw);
    return () => {
      stop = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", release);
    };
  }, [g, end]);
  return <canvas ref={ref} aria-label={g.rule} />;
}
