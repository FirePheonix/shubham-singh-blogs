import { mkdir, writeFile } from "node:fs/promises";
import {
  siApple,
  siGithub,
  siHuggingface,
  siNvidia,
  siRust,
} from "simple-icons";

const outDir = new URL("../public/qwen-custom-kernels/", import.meta.url);

const colors = {
  ink: "#111827",
  muted: "#4b5563",
  line: "#cbd5e1",
  panel: "#f8fafc",
  panel2: "#f1f5f9",
  blue: "#2563eb",
  green: "#16a34a",
  red: "#dc2626",
  amber: "#d97706",
};

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function svg({ width = 1200, height = 720, title, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${esc(title)}</title>
  <desc id="desc">White-mode systems diagram for the Custom Kernels Are King blog post.</desc>
  <defs>
    <style>
      .title{font:700 34px ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;fill:${colors.ink}}
      .h{font:700 22px ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;fill:${colors.ink}}
      .t{font:500 17px ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;fill:${colors.ink}}
      .s{font:500 14px ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;fill:${colors.muted}}
      .tiny{font:600 12px ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;fill:${colors.muted}}
      .panel{fill:${colors.panel};stroke:${colors.line};stroke-width:2}
      .box{fill:white;stroke:${colors.ink};stroke-width:2}
      .soft{fill:${colors.panel2};stroke:${colors.line};stroke-width:2}
      .arrow{stroke:${colors.ink};stroke-width:2.4;fill:none;marker-end:url(#arrow)}
      .blue{fill:${colors.blue}}
      .green{fill:${colors.green}}
      .amber{fill:${colors.amber}}
      .red{fill:${colors.red}}
      .dash{stroke-dasharray:8 8}
    </style>
    <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth">
      <path d="M0,0 L0,6 L9,3 z" fill="${colors.ink}" />
    </marker>
  </defs>
  <rect width="${width}" height="${height}" fill="white"/>
  ${body}
</svg>
`;
}

function icon(iconDef, x, y, size, color = colors.ink) {
  const scale = size / 24;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="${iconDef.path}" fill="${color}"/></g>`;
}

function box(x, y, w, h, label, sub = "", fillClass = "box") {
  const labelY = sub ? y + h / 2 - 4 : y + h / 2 + 6;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${fillClass}"/>
  <text x="${x + w / 2}" y="${labelY}" text-anchor="middle" class="t">${esc(label)}</text>
  ${sub ? `<text x="${x + w / 2}" y="${labelY + 24}" text-anchor="middle" class="s">${esc(sub)}</text>` : ""}`;
}

function pill(x, y, text, color = colors.blue) {
  return `<rect x="${x}" y="${y}" width="${text.length * 8 + 30}" height="34" rx="17" fill="white" stroke="${color}" stroke-width="2"/>
  <text x="${x + 15}" y="${y + 22}" class="tiny" fill="${color}">${esc(text)}</text>`;
}

const diagrams = [
  {
    file: "pipeline-vs-kernel.svg",
    title: "Pipeline speed versus kernel speed",
    body: `
      <text x="60" y="66" class="title">Pipeline speed vs kernel speed</text>
      <text x="60" y="98" class="s">Both are CPU optimized. They are optimizing different parts of the stack.</text>
      <rect x="60" y="140" width="500" height="500" rx="14" class="panel"/>
      <rect x="640" y="140" width="500" height="500" rx="14" class="panel"/>
      ${icon(siNvidia, 92, 170, 30, colors.green)}
      <text x="132" y="194" class="h">Parakeet tray app</text>
      <text x="92" y="224" class="s">Goal: hide wait by overlapping work with speaking time.</text>
      ${box(100, 270, 150, 64, "Mic input")}
      <path d="M250 302 H300" class="arrow"/>
      ${box(300, 270, 170, 64, "10s chunks")}
      <path d="M185 334 V394" class="arrow"/>
      ${box(100, 394, 170, 64, "Worker decode", "sherpa-onnx")}
      <path d="M270 426 H320" class="arrow"/>
      ${box(320, 394, 170, 64, "Clipboard", "tail only at stop")}
      ${pill(100, 520, "app layer")}
      ${pill(210, 520, "latency hidden", colors.green)}
      ${pill(355, 520, "runtime delegated", colors.amber)}
      ${icon(siRust, 672, 170, 30, colors.ink)}
      <text x="712" y="194" class="h">QwenASR engine</text>
      <text x="672" y="224" class="s">Goal: shrink the cost of each token at the source.</text>
      ${box(680, 270, 155, 64, "Loader", "safetensors")}
      <path d="M835 302 H885" class="arrow"/>
      ${box(885, 270, 170, 64, "INT8 weights", "sidecar")}
      <path d="M765 334 V394" class="arrow"/>
      ${box(680, 394, 170, 64, "Fused kernels", "NEON / AVX")}
      <path d="M850 426 H900" class="arrow"/>
      ${box(900, 394, 170, 64, "Scheduler", "dynamic chunks")}
      ${pill(680, 520, "runtime layer")}
      ${pill(805, 520, "latency reduced", colors.blue)}
      ${pill(960, 520, "kernels owned", colors.green)}
      <path d="M585 160 V620" stroke="${colors.line}" stroke-width="2" class="dash"/>
    `,
  },
  {
    file: "month-of-optimization.svg",
    title: "A month of squeezing the stack",
    body: `
      <text x="60" y="66" class="title">A month of squeezing the stack</text>
      <text x="60" y="98" class="s">The speed is not one trick. It is repeated build, measure, keep, revert.</text>
      <path d="M120 310 H1080" stroke="${colors.ink}" stroke-width="3"/>
      ${["Port + baseline","WER recovery","Kernel rounds","Thread sweeps","Sidecar + micro-opts"].map((label, i) => {
        const x = 140 + i * 220;
        const c = [colors.blue, colors.amber, colors.green, colors.blue, colors.green][i];
        return `<circle cx="${x}" cy="310" r="22" fill="white" stroke="${c}" stroke-width="5"/>
        <text x="${x}" y="248" text-anchor="middle" class="h">${esc(label)}</text>
        <rect x="${x - 78}" y="350" width="156" height="92" rx="8" class="soft"/>
        <text x="${x}" y="382" text-anchor="middle" class="tiny">bench</text>
        <text x="${x}" y="408" text-anchor="middle" class="tiny">WER gate</text>
        <text x="${x}" y="434" text-anchor="middle" class="tiny">keep / revert</text>`;
      }).join("")}
      <rect x="170" y="500" width="860" height="72" rx="12" fill="white" stroke="${colors.ink}" stroke-width="2"/>
      <text x="600" y="545" text-anchor="middle" class="h">Fourteen rounds of pressure, not one magic flag.</text>
      ${icon(siGithub, 64, 270, 32, colors.ink)}
    `,
  },
  {
    file: "latency-comparison.svg",
    title: "Latency comparison",
    body: `
      <text x="60" y="66" class="title">Latency snapshot</text>
      <text x="60" y="98" class="s">28.2-second sample, median inference latency from local benchmark docs.</text>
      ${[
        ["qwen-asr latest CPU", 613, colors.blue],
        ["mlx-audio MLX GPU", 688, colors.green],
        ["second-state MLX GPU", 1414, colors.amber],
        ["upstream C CPU", 1660, colors.muted],
        ["first Rust port CPU", 1698, colors.muted],
      ].map(([label, ms, color], i) => {
        const y = 170 + i * 86;
        const w = Math.round((ms / 1700) * 760);
        return `<text x="90" y="${y + 30}" class="t">${esc(label)}</text>
        <rect x="340" y="${y}" width="780" height="42" rx="8" fill="${colors.panel2}" stroke="${colors.line}" stroke-width="1.5"/>
        <rect x="340" y="${y}" width="${w}" height="42" rx="8" fill="${color}"/>
        <text x="${340 + w + 18}" y="${y + 28}" class="t">${ms} ms</text>`;
      }).join("")}
      <rect x="82" y="612" width="1036" height="54" rx="10" fill="white" stroke="${colors.line}" stroke-width="2"/>
      <text x="600" y="646" text-anchor="middle" class="s">The point is the speed tier: this is not a normal first port result.</text>
    `,
  },
  {
    file: "ownership-stack.svg",
    title: "Who owns which layer",
    body: `
      <text x="60" y="66" class="title">Who owns which layer?</text>
      <text x="60" y="98" class="s">The clearest difference: app orchestration versus owning the inference engine.</text>
      <rect x="90" y="150" width="430" height="440" rx="14" class="panel"/>
      <rect x="680" y="150" width="430" height="440" rx="14" class="panel"/>
      <text x="305" y="198" text-anchor="middle" class="h">Parakeet app</text>
      <text x="895" y="198" text-anchor="middle" class="h">QwenASR</text>
      ${["Tray + hotkey","Mic buffer","Chunk queue","Worker threads","sherpa-onnx runtime"].map((label, i) => box(150, 235 + i * 62, 310, 44, label, "", i === 4 ? "soft" : "box")).join("")}
      ${["CLI / API","Model loader","Encoder + decoder","Kernels","Thread pool + WER gates"].map((label, i) => box(740, 235 + i * 62, 310, 44, label, "", "box")).join("")}
      <path d="M520 368 H680" class="arrow"/>
      <text x="600" y="338" text-anchor="middle" class="s">same goal</text>
      <text x="600" y="392" text-anchor="middle" class="s">different ownership</text>
      ${icon(siHuggingface, 255, 528, 28, colors.amber)}
      ${icon(siRust, 845, 528, 28, colors.ink)}
    `,
  },
  {
    file: "effort-map.svg",
    title: "Every bit they optimized",
    body: `
      <text x="60" y="66" class="title">Every bit they optimized</text>
      <text x="60" y="98" class="s">The work spreads across memory, kernels, scheduling, allocation, and correctness gates.</text>
      <circle cx="600" cy="360" r="86" fill="white" stroke="${colors.ink}" stroke-width="3"/>
      <text x="600" y="354" text-anchor="middle" class="h">QwenASR</text>
      <text x="600" y="382" text-anchor="middle" class="s">from scratch</text>
      ${[
        ["Memory traffic","INT8, sidecar, mmap",600,150,colors.blue],
        ["Kernel fusion","SwiGLU, lm_head, residuals",900,250,colors.green],
        ["SIMD paths","NEON, AVX, Accelerate",840,520,colors.amber],
        ["Scheduling","dynamic work stealing",360,520,colors.blue],
        ["Scratch reuse","thread-local buffers",300,250,colors.green],
      ].map(([a,b,x,y,c]) => `<path d="M600 360 L${x} ${y}" stroke="${colors.line}" stroke-width="2"/>
        <rect x="${x - 145}" y="${y - 48}" width="290" height="96" rx="10" fill="white" stroke="${c}" stroke-width="2"/>
        <text x="${x}" y="${y - 8}" text-anchor="middle" class="h">${esc(a)}</text>
        <text x="${x}" y="${y + 22}" text-anchor="middle" class="s">${esc(b)}</text>`).join("")}
      ${icon(siApple, 820, 500, 30, colors.ink)}
    `,
  },
  {
    file: "memory-traffic.svg",
    title: "Memory traffic strategy",
    body: `
      <text x="60" y="66" class="title">Memory traffic first</text>
      <text x="60" y="98" class="s">The warm path avoids rebuilding quantized buffers every process start.</text>
      <text x="120" y="182" class="h">Cold run</text>
      ${box(120, 220, 170, 62, "BF16 weights")}
      <path d="M290 251 H360" class="arrow"/>
      ${box(360, 220, 190, 62, "INT8 quantize", "per-row scales")}
      <path d="M550 251 H620" class="arrow"/>
      ${box(620, 220, 190, 62, "Decode kernels")}
      <path d="M810 251 H880" class="arrow"/>
      ${box(880, 220, 190, 62, "Write sidecar")}
      <text x="120" y="382" class="h">Warm run</text>
      ${box(250, 420, 230, 70, "mmap INT8 sidecar", "validated metadata")}
      <path d="M480 455 H590" class="arrow"/>
      ${box(590, 420, 230, 70, "Decode kernels", "no bulk re-quantize")}
      ${pill(250, 545, "less repeated startup work", colors.green)}
      ${pill(525, 545, "less weight traffic per token", colors.blue)}
      ${icon(siRust, 930, 430, 34, colors.ink)}
    `,
  },
  {
    file: "fusion-locality.svg",
    title: "Fusion and locality",
    body: `
      <text x="60" y="66" class="title">Fusion is fewer trips through memory</text>
      <text x="60" y="98" class="s">The point is not pretty code. The point is fewer temporary buffers and better locality.</text>
      <text x="170" y="170" class="h">Before</text>
      ${box(110, 220, 140, 58, "Matmul")}
      <path d="M250 249 H305" class="arrow"/>
      ${box(305, 220, 150, 58, "Write temp")}
      <path d="M455 249 H510" class="arrow"/>
      ${box(510, 220, 150, 58, "Activation")}
      <path d="M660 249 H715" class="arrow"/>
      ${box(715, 220, 150, 58, "Write temp")}
      <path d="M865 249 H920" class="arrow"/>
      ${box(920, 220, 150, 58, "Residual")}
      <text x="170" y="390" class="h">After</text>
      <rect x="220" y="435" width="760" height="86" rx="12" fill="white" stroke="${colors.blue}" stroke-width="3"/>
      <text x="600" y="470" text-anchor="middle" class="h">Fused matmul + activation + accumulate</text>
      <text x="600" y="500" text-anchor="middle" class="s">intermediates stay hot; fewer full-buffer passes</text>
      ${pill(300, 575, "less temp memory", colors.green)}
      ${pill(505, 575, "better cache behavior", colors.blue)}
      ${pill(750, 575, "fewer sweeps", colors.amber)}
    `,
  },
  {
    file: "platform-paths.svg",
    title: "Platform kernel paths",
    body: `
      <text x="60" y="66" class="title">Custom where needed, vendor primitives where better</text>
      <text x="60" y="98" class="s">The stack chooses per operation and per platform instead of pretending one path wins everywhere.</text>
      ${box(480, 160, 240, 70, "Kernel dispatcher", "shape + platform")}
      <path d="M600 230 V290" class="arrow"/>
      ${box(130, 330, 230, 76, "NEON path", "ARM hot kernels")}
      ${box(485, 330, 230, 76, "AVX path", "x86_64 kernels")}
      ${box(840, 330, 230, 76, "Accelerate / vDSP", "Apple primitives")}
      <path d="M600 290 C360 292 270 315 245 330" class="arrow"/>
      <path d="M600 290 V330" class="arrow"/>
      <path d="M600 290 C840 292 930 315 955 330" class="arrow"/>
      <path d="M245 406 C320 500 480 535 600 548" class="arrow"/>
      <path d="M600 406 V548" class="arrow"/>
      <path d="M955 406 C880 500 720 535 600 548" class="arrow"/>
      ${box(490, 548, 220, 64, "Decoder output")}
      ${icon(siApple, 908, 350, 30, colors.ink)}
    `,
  },
  {
    file: "scheduler-dynamic.svg",
    title: "Static split versus dynamic chunks",
    body: `
      <text x="60" y="66" class="title">Many threads is not the same as good scheduling</text>
      <text x="60" y="98" class="s">Dynamic chunks let faster cores drain more work instead of waiting on one slow slice.</text>
      <text x="100" y="170" class="h">Static split</text>
      ${[0,1,2,3].map((i) => {
        const w = [260, 260, 260, 420][i];
        return `<rect x="240" y="${145 + i * 58}" width="${w}" height="32" rx="6" fill="${i === 3 ? colors.amber : colors.panel2}" stroke="${colors.line}" stroke-width="1.5"/>
        <text x="120" y="${167 + i * 58}" class="s">worker ${i + 1}</text>`;
      }).join("")}
      <text x="780" y="280" class="s">fast cores idle at the tail</text>
      <text x="100" y="430" class="h">Dynamic chunks</text>
      ${[0,1,2,3].map((row) => Array.from({ length: row === 0 ? 8 : row === 1 ? 7 : row === 2 ? 5 : 4 }, (_, i) => `<rect x="${240 + i * 72}" y="${405 + row * 48}" width="54" height="28" rx="5" fill="${row < 2 ? colors.blue : colors.panel2}" opacity="${row < 2 ? 0.9 : 1}" stroke="${colors.line}" stroke-width="1"/>`).join("")).join("")}
      <text x="780" y="520" class="s">faster cores pull more chunks</text>
    `,
  },
  {
    file: "allocation-reuse.svg",
    title: "Allocation churn versus reuse",
    body: `
      <text x="60" y="66" class="title">Hot-path allocation removal</text>
      <text x="60" y="98" class="s">The boring scratch-buffer work is what makes repeated inference less jittery.</text>
      <rect x="95" y="155" width="455" height="430" rx="14" class="panel"/>
      <rect x="650" y="155" width="455" height="430" rx="14" class="panel"/>
      <text x="322" y="205" text-anchor="middle" class="h">Before</text>
      <text x="878" y="205" text-anchor="middle" class="h">After</text>
      ${["alloc","compute","free","alloc","compute","free"].map((label, i) => box(190 + (i % 3) * 110, 260 + Math.floor(i / 3) * 110, 92, 50, label, "", label === "compute" ? "soft" : "box")).join("")}
      <path d="M282 285 H300" class="arrow"/><path d="M392 285 H410" class="arrow"/>
      <path d="M282 395 H300" class="arrow"/><path d="M392 395 H410" class="arrow"/>
      <rect x="735" y="270" width="285" height="78" rx="10" fill="white" stroke="${colors.green}" stroke-width="3"/>
      <text x="878" y="302" text-anchor="middle" class="h">thread-local scratch</text>
      <text x="878" y="330" text-anchor="middle" class="s">grown once, reused in hot loops</text>
      <path d="M878 348 V420" class="arrow"/>
      ${box(755, 420, 245, 66, "compute repeatedly", "less allocator noise")}
    `,
  },
  {
    file: "quality-gate-loop.svg",
    title: "The keep or revert loop",
    body: `
      <text x="60" y="66" class="title">The keep or revert loop</text>
      <text x="60" y="98" class="s">The strongest signal in the docs: clever speedups had to survive quality gates.</text>
      ${box(110, 300, 150, 70, "Idea")}
      <path d="M260 335 H345" class="arrow"/>
      ${box(345, 300, 170, 70, "Implement")}
      <path d="M515 335 H600" class="arrow"/>
      ${box(600, 300, 170, 70, "Benchmark")}
      <path d="M770 335 H855" class="arrow"/>
      ${box(855, 300, 170, 70, "WER gate")}
      <path d="M940 370 V450 H600 V405" class="arrow"/>
      <rect x="478" y="450" width="244" height="110" rx="12" fill="white" stroke="${colors.ink}" stroke-width="2"/>
      <text x="600" y="494" text-anchor="middle" class="h">Keep or revert</text>
      <text x="600" y="524" text-anchor="middle" class="s">INT4 rollback proves the discipline</text>
      <path d="M478 505 H250 V370" class="arrow"/>
      ${pill(800, 450, "pass: keep", colors.green)}
      ${pill(800, 500, "fail: revert", colors.red)}
    `,
  },
];

await mkdir(outDir, { recursive: true });

for (const diagram of diagrams) {
  await writeFile(new URL(diagram.file, outDir), svg(diagram), "utf8");
}

console.log(`Generated ${diagrams.length} SVGs in ${outDir.pathname}`);
