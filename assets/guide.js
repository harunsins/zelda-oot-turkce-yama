(() => {
  const $ = (selector) => document.querySelector(selector);
  const steps = [...document.querySelectorAll(".chapters li")];
  const scenes = [...document.querySelectorAll(".scene")];
  const bars = [...document.querySelectorAll(".timeline i")];
  const play = $("#play"),
    stage = $(".stage"),
    pointer = $(".pointer");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const lengths = [4100, 4300, 4500, 4500, 4800];
  let index = 0,
    automatic = !reduced.matches,
    visible = true;
  let still = false;
  let animations = [],
    clock;
  const natural = "cubic-bezier(.28,.04,.22,1)";

  function sync() {
    const moving = automatic && visible && !document.hidden;
    play.classList.toggle("running", automatic);
    play.querySelector("span").textContent = automatic ? "Duraklat" : "Oynat";
    for (const action of animations) {
      if (moving) action.play();
      else action.pause();
    }
  }

  function select(n, progress = 0) {
    if (clock) clock.onfinish = null;
    animations.forEach((a) => a.cancel());
    animations = [];
    index = (n + steps.length) % steps.length;
    steps.forEach((step, i) => {
      step.classList.toggle("active", i === index);
      step.querySelector("button").setAttribute("aria-current", i === index ? "step" : "false");
      scenes[i].hidden = i !== index;
      bars[i].className = i === index ? "current" : i < index ? "passed" : "";
    });
    $("#position").textContent = "Adım " + (index + 1) + " / " + steps.length;
    const scene = scenes[index],
      duration = lengths[index];
    const find = (key) => scene.querySelector(key);
    const area = stage.getBoundingClientRect();
    const center = (key, x = 0.5, y = 0.5) => {
      const r = find(key).getBoundingClientRect();
      return [r.left - area.left + r.width * x, r.top - area.top + r.height * y];
    };
    const offset = ([x, y]) => "translate(" + x + "px," + y + "px)";
    function animate(node, frames, start = 0, end = 1, easing = natural) {
      const target = typeof node === "string" ? find(node) : node;
      const a = target.animate(frames, {
        duration: duration * (end - start),
        delay: start * duration,
        endDelay: (1 - end) * duration,
        fill: "both",
        easing,
      });
      a.pause();
      animations.push(a);
      return a;
    }
    function enter(key, start, end) {
      animate(
        key,
        [
          { opacity: 0, transform: "translateY(7px)" },
          { opacity: 1, transform: "none" },
        ],
        start,
        end,
      );
    }
    function fade(key, start, end) {
      animate(key, { opacity: [1, 0] }, start, end).effect.updateTiming({ fill: "forwards" });
    }
    const route = [
      { offset: 0, transform: offset([area.width * 0.76, area.height * 0.78]), easing: natural },
    ];
    function aim(point, time, hold = 0.065) {
      route.push(
        { offset: time, transform: offset(point) },
        { offset: time + hold, transform: offset(point), easing: natural },
      );
    }
    const pulses = [];
    function tap(point, time) {
      aim(point, time);
      pulses.push(
        { offset: time, opacity: 0, transform: "scale(.24)" },
        { offset: time + 0.02, opacity: 1, transform: "scale(.5)" },
        { offset: time + 0.12, opacity: 0, transform: "scale(1.15)" },
      );
    }

    let vanish = 0.8;
    if (index === 0 || index === 1) {
      const first = center(".source", 0.55),
        second = center(".option", 0.77);
      tap(first, 0.2);
      enter(".options-list", 0.235, 0.32);
      tap(second, 0.51);
      animate(".option", { transform: ["scale(1)", "scale(.96)", "scale(1)"] }, 0.51, 0.61);
      fade(".options-list", 0.62, 0.685);
      enter(".result", 0.665, 0.79);
      aim(center(".result", 0.73, 0.8), 0.76);
      vanish = 0.85;
    } else if (index === 2) {
      const origin = center(".origin", 0.5, 0.4),
        dest = center(".destination", 0.5, 0.4);
      const delta = dest[0] - origin[0];
      const top = find(".origin").getBoundingClientRect().top - find(".panes").getBoundingClientRect().top;
      find(".parcel").style.top = top + "px";
      tap(origin, 0.21);
      const bend = [origin[0] + delta * 0.5, origin[1] - 22];
      route[route.length - 1].easing = "ease-in";
      route.push(
        { offset: 0.46, transform: offset(bend), easing: "ease-out" },
        { offset: 0.645, transform: offset(dest) },
      );
      animate(
        ".parcel",
        [
          { transform: "translate(0,0)", opacity: 0, offset: 0 },
          { transform: "translate(0,0)", opacity: 1, offset: 0.275, easing: "ease-in" },
          { transform: "translate(" + delta / 2 + "px,-22px)", opacity: 1, offset: 0.46, easing: "ease-out" },
          { transform: "translate(" + delta + "px,0)", opacity: 1, offset: 0.645 },
          { transform: "translate(" + delta + "px,0)", opacity: 0, offset: 0.68 },
          { opacity: 0, offset: 1 },
        ],
        0,
        1,
        "linear",
      );
      animate(".destination", { opacity: [0, 1] }, 0.644, 0.66);
      animate(".target", { backgroundColor: ["transparent", "#f9d67519", "transparent"] }, 0.45, 0.89);
      enter(".result", 0.68, 0.78);
      vanish = 0.72;
    } else if (index === 3) {
      tap(center(".tick"), 0.3);
      animate(
        ".tick svg",
        [
          { transform: "scale(.1)", opacity: 0 },
          { transform: "scale(1.12)", opacity: 1 },
          { transform: "scale(1)", opacity: 1 },
        ],
        0.31,
        0.41,
      );
      tap(center(".save", 0.67), 0.65);
      animate(".save", { transform: ["scale(1)", "scale(.92)", "scale(1)"] }, 0.65, 0.74);
      enter(".result", 0.72, 0.81);
    } else {
      tap(center(".dialect", 0.69), 0.19);
      enter(".dialect .done", 0.205, 0.28);
      tap(center(".start", 0.72), 0.44);
      animate(".start", { transform: ["scale(1)", "scale(.94)", "scale(1)"] }, 0.44, 0.52);
      vanish = 0.52;
      animate(".finish", { opacity: [0, 1] }, 0.525, 0.63);
      enter(".finish div", 0.64, 0.72);
    }
    animate(
      scene,
      [
        { opacity: 0, transform: "translateY(6px)", offset: 0 },
        { opacity: 1, transform: "translateY(0)", offset: 0.065 },
        { opacity: 1, transform: "translateY(0)", offset: 0.961 },
        { opacity: 0, transform: "translateY(-3px)", offset: 1 },
      ],
      0,
      1,
      "linear",
    );
    route.push({ ...route[route.length - 1], offset: 1 });
    animate(pointer, route, 0, 1, "linear");
    animate(
      pointer,
      [
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: 0.11 },
        { opacity: 1, offset: vanish },
        { opacity: 0, offset: vanish + 0.08 },
        { opacity: 0, offset: 1 },
      ],
      0,
      1,
      "linear",
    );
    animate(pointer.querySelector("i"), pulses, 0, 1, "linear");
    clock = animate(bars[index], { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, 0, 1, "linear");
    for (const a of animations) a.currentTime = progress * duration;
    clock.onfinish = () => {
      if (automatic) select(index + 1);
    };
    sync();
  }

  function jump(n) {
    still = !automatic;
    select(n, still ? 0.94 : 0);
  }
  if (stage.animate && window.IntersectionObserver && window.ResizeObserver) {
    play.addEventListener("click", () => {
      automatic = !automatic;
      if (automatic && still) jump(index);
      else sync();
    });
    $("#back").addEventListener("click", () => jump(index - 1));
    $("#forward").addEventListener("click", () => jump(index + 1));
    steps.forEach((step, i) => step.querySelector("button").addEventListener("click", () => jump(i)));
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", () => {
      if (reduced.matches) {
        automatic = false;
        jump(index);
      }
    });
    $(".preview").hidden = false;
    $(".walk").classList.add("ready");
    jump(0);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(stage);
    new ResizeObserver(() => select(index, Math.min(0.999, clock.currentTime / lengths[index]))).observe(
      stage,
    );
  }
  const status = $(".directory [role=status]");
  let timeout;
  $("#copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($(".directory code").textContent);
      status.textContent = "Kopyalandı";
    } catch {
      window.getSelection().selectAllChildren($(".directory code"));
      status.textContent = "Yolu seçip kopyalayın";
    }
    clearTimeout(timeout);
    timeout = setTimeout(() => (status.textContent = ""), 2500);
  });
})();
