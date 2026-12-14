(() => {
  const $ = (selector) => document.querySelector(selector);
  const steps = [...document.querySelectorAll(".chapters li")];
  const scenes = [...document.querySelectorAll(".scene")];
  const play = $("#play");
  let index = 0,
    timer;
  function stop() {
    clearTimeout(timer);
    timer = null;
    play.classList.remove("running");
    play.querySelector("span").textContent = "Oynat";
  }
  function select(n) {
    index = n;
    steps.forEach((step, i) => {
      step.querySelector("button").setAttribute("aria-expanded", i === n);
      step.querySelector("p").hidden = i !== n;
      scenes[i].hidden = i !== n;
    });
    $("#position").textContent = "Adım " + (index + 1) + " / " + steps.length;
    $("#back").disabled = n === 0;
    $("#forward").disabled = n === steps.length - 1;
    if (n === steps.length - 1) stop();
  }
  function jump(n) {
    stop();
    select(n);
  }
  function run() {
    play.classList.add("running");
    play.querySelector("span").textContent = "Duraklat";
    timer = setTimeout(() => {
      select(index + 1);
      if (timer) run();
    }, 8500);
  }
  play.addEventListener("click", () => {
    if (timer) {
      stop();
      return;
    }
    if (index === steps.length - 1) select(0);
    run();
  });
  $("#back").addEventListener("click", () => jump(index - 1));
  $("#forward").addEventListener("click", () => jump(index + 1));
  steps.forEach((step, n) => step.querySelector("button").addEventListener("click", () => jump(n)));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  select(0);
  $(".preview").hidden = false;
  $(".walk").classList.add("ready");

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
