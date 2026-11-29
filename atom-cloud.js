(() => {
  const figure = document.querySelector(".hero-model");
  const layers = figure.querySelectorAll(".cloud-samples");
  const contexts = Array.from(layers, (layer) => layer.getContext("2d"));
  if (contexts.some((context) => !context)) return;

  const orbitals = [
    { kind: "1s", samples: 460, colour: "#c2f5ff", scale: 7, opacity: .23 },
    { kind: "2s", samples: 980, colour: "#6acaff", scale: 14, opacity: .44 },
    { kind: "2p", axis: "x", samples: 640, colour: "#66ffe2", scale: 17, opacity: .57 },
    { kind: "2p", axis: "y", samples: 640, colour: "#a89dff", scale: 17, opacity: .62 },
  ];
  const tilt = Math.PI / 6;
  const cosine = Math.cos(tilt);
  const sine = Math.sin(tilt);
  let seed = 12412;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  function gammaSample(shape) {
    let sum = 0;
    for (let term = 0; term < shape; term++) sum -= Math.log(random());
    return sum;
  }

  // Sample scaled hydrogen-like orbitals for the independent-electron picture.
  function radialSample(kind) {
    if (kind === "1s") return gammaSample(3) / 2;
    if (kind === "2p") return gammaSample(5);

    // The 2s radial density is proportional to r²(2−r)² exp(−r).
    // A mixture of gamma densities bounds it and keeps the radial node.
    while (true) {
      const radius = gammaSample(random() < .25 ? 3 : 5);
      if (random() < (2 - radius) ** 2 / (4 + radius ** 2)) return radius;
    }
  }

  function drawCloud(context, counts) {
    const { width, height } = context.canvas;
    context.scale(2, 2);
    context.translate(width / 4, height / 4);
    context.globalCompositeOperation = "screen";

    for (const orbital of orbitals) {
      context.fillStyle = orbital.colour;
      for (let sample = 0; sample < orbital.samples * counts; sample++) {
        const radius = radialSample(orbital.kind) * orbital.scale;
        const vertical = 2 * random() - 1;
        // Squared p-orbital amplitude weights directions by cos² of the polar angle.
        const polar = orbital.axis ? Math.cbrt(vertical) : vertical;
        const azimuth = random() * 2 * Math.PI;
        const inPlane = radius * Math.sqrt(1 - polar ** 2);
        const across = inPlane * Math.cos(azimuth);
        const along = radius * polar;
        const x = orbital.axis === "x" ? along : across;
        const y = orbital.axis === "x" ? across : orbital.axis === "y" ? along : inPlane * Math.sin(azimuth);
        const pointX = x * cosine - y * sine;
        const pointY = x * sine + y * cosine;
        const edge = Math.hypot(pointX / 180, pointY / 140);
        const fade = Math.max(0, Math.min(1, (1 - edge) / .28));
        const brightness = random();
        context.globalAlpha = fade * orbital.opacity * (.35 + .65 * brightness);
        context.beginPath();
        context.arc(pointX, pointY, .42 + .68 * brightness, 0, 2 * Math.PI);
        context.fill();
      }
    }
  }

  // The points stay fixed. The overlay varies visibility without tracing trajectories.
  drawCloud(contexts[0], 1);
  drawCloud(contexts[1], .55);

  const motionButton = figure.querySelector(".cloud-motion");
  motionButton.hidden = false;
  motionButton.addEventListener("click", () => {
    const paused = figure.classList.toggle("cloud-paused");
    motionButton.textContent = paused ? "Play cloud animation" : "Pause cloud animation";
  });
})();
