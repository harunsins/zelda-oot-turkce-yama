(() => {
  const $ = (selector) => document.querySelector(selector);
  const root = document.documentElement;
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };
  const label = (button, text) => {
    button.title = text;
    button.setAttribute("aria-label", text);
  };

  const menu = $("#menu");
  const nav = $("#links");
  function toggleMenu(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", open);
  }
  menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  const theme = $("#theme");
  function reflectTheme() {
    const light = root.dataset.theme === "light";
    label(theme, light ? "Koyu temaya geç" : "Açık temaya geç");
    $('meta[name="theme-color"]').content = light ? "#fffaf0" : "#071b1c";
  }
  reflectTheme();
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let reveal,
    selected = root.dataset.theme || "dark";
  const forest = new Image();
  forest.decoding = "async";
  forest.src = selected === "light" ? "assets/kokiri.webp" : "assets/gunduz.webp";
  function applyTheme() {
    root.dataset.theme = selected;
    save("zelda-oot-theme", selected);
    reflectTheme();
    if (!calm.matches) {
      theme.querySelector(selected === "light" ? ".moon" : ".sun").animate?.(
        [
          { transform: "rotate(-80deg) scale(.45)", opacity: 0 },
          { transform: "rotate(12deg) scale(1.12)", opacity: 1, offset: 0.7 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 480, easing: "cubic-bezier(.2,.72,.24,1)" },
      );
    }
  }
  theme.addEventListener("click", () => {
    selected = selected === "light" ? "dark" : "light";
    reveal?.skipTransition();
    if (!document.startViewTransition || calm.matches) {
      applyTheme();
      return;
    }
    const box = theme.getBoundingClientRect();
    const x = box.left + box.width / 2,
      y = box.top + box.height / 2;
    const reach = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    root.style.setProperty("--origin", x + "px " + y + "px");
    root.style.setProperty("--reach", reach + "px");
    root.classList.add("eclipse");
    const active = (reveal = document.startViewTransition(() => {
      if (reveal === active) applyTheme();
    }));
    active.ready.catch(() => {});
    active.finished.finally(() => {
      if (active !== reveal) return;
      reveal = null;
      root.classList.remove("eclipse");
      root.style.removeProperty("--origin");
      root.style.removeProperty("--reach");
    });
  });
  calm.addEventListener("change", () => {
    if (calm.matches) reveal?.skipTransition();
  });

  if ($(".hero") && !calm.matches) {
    const glow = document.createElement("div");
    glow.className = "fireflies";
    glow.setAttribute("aria-hidden", "true");
    for (let n = 0; n < 26; n++) {
      const light = document.createElement("i");
      light.style.cssText =
        "left:" +
        ((n * 37) % 99) +
        "%;top:" +
        (19 + ((n * 17) % 66)) +
        "%;animation-delay:-" +
        ((n * 2.39) % 8) +
        "s;animation-duration:" +
        (6 + (n % 5)) +
        "s";
      glow.append(light);
    }
    $(".hero").prepend(glow);
  }

  const audio = $("audio");
  const sound = $("#sound");
  const volume = $("#volume");
  volume.value = read("zelda-music-volume") ?? 45;
  function setVolume() {
    audio.volume = Number(volume.value) / 100;
    $(".volume output").value = volume.value + "%";
  }
  setVolume();
  volume.addEventListener("input", () => {
    setVolume();
    save("zelda-music-volume", volume.value);
  });
  function reflectAudio() {
    sound.setAttribute("aria-pressed", !audio.paused && audio.volume > 0 && !audio.muted);
    sound.title = sound.getAttribute("aria-pressed") === "true" ? "Müziği durdur" : "Müziği aç";
  }
  audio.addEventListener("playing", reflectAudio);
  audio.addEventListener("pause", reflectAudio);
  audio.addEventListener("volumechange", reflectAudio);
  sound.addEventListener("click", async () => {
    if (!audio.paused && audio.volume > 0 && !audio.muted) {
      audio.pause();
      return;
    }
    audio.muted = false;
    if (!audio.volume) {
      volume.value = 45;
      setVolume();
    }
    try {
      await audio.play();
    } catch {
      sound.title = "Müzik yüklenemedi. Yeniden deneyin";
    }
  });

  const rail = $(".rail");
  if (!rail) return;
  const shots = [...rail.children];
  const motion = calm;
  const prev = $("#prev"),
    next = $("#next");
  rail.classList.add("ready");
  $(".gallery-controls").hidden = false;
  const stride = () => shots[1].offsetLeft - shots[0].offsetLeft;
  function updateGallery() {
    const start = Math.round(rail.scrollLeft / stride());
    const end = Math.min(shots.length, start + Math.round(rail.clientWidth / stride()));
    prev.disabled = start === 0;
    next.disabled = end === shots.length;
    $("#count").textContent = (end === start + 1 ? end : start + 1 + "–" + end) + " / " + shots.length;
  }
  function shift(direction) {
    rail.scrollBy({ left: stride() * direction, behavior: motion.matches ? "instant" : "smooth" });
  }
  prev.addEventListener("click", () => shift(-1));
  next.addEventListener("click", () => shift(1));
  rail.addEventListener("scroll", updateGallery, { passive: true });
  window.addEventListener("resize", updateGallery);
  updateGallery();

  const box = $("dialog"),
    image = $("dialog img");
  let index = 0;
  function show(n) {
    index = (n + shots.length) % shots.length;
    const link = shots[index];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    $("dialog span").textContent = link.textContent.trim() + " · " + (index + 1) + " / " + shots.length;
  }
  shots.forEach((shot, n) =>
    shot.addEventListener("click", (event) => {
      if (!box.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      show(n);
      box.showModal();
    }),
  );
  $("#before").addEventListener("click", () => show(index - 1));
  $("#after").addEventListener("click", () => show(index + 1));
  $("#dismiss").addEventListener("click", () => box.close());
  box.addEventListener("click", (event) => {
    if (event.target === box) box.close();
  });
  box.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });
  let startX;
  image.addEventListener(
    "touchstart",
    (event) => {
      startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    },
    { passive: true },
  );
  image.addEventListener("touchend", (event) => {
    if (startX === null || event.touches.length) return;
    const delta = event.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 50) show(index - Math.sign(delta));
  });
})();
