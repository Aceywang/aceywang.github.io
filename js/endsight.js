/* Endsight · 只演示打出的两张 Glimmer。规则见 V5 第 5、6 节。 */
(function () {
  "use strict";

  const root = document.getElementById("card-pairs");
  const art = new URL("../assets/endsight/glimmers/", document.currentScript.src);
  const hues = ["Dawn", "Dusk", "Night"];
  const omens = ["Mirror", "Bones", "Gale", "Ward", "Scry", "Chart", "Eclipse", "Clash", "Usurp"];
  const effects = [
    [
      "与一名对手私下比较各自留牌的点数。点数较小的一方出局，平局则都留下。",
      "Secretly compare the numbers on the cards you and your opponent kept. The lower number is out. On a tie, both stay in."
    ],
    [
      "选一名对手，猜一个数字（0 到 4 或 ∞）。猜中对方的手牌点数，对方就出局。",
      "Name another player and guess their number (0–4 or ∞). If you’re right, they’re out."
    ],
    [
      "指定一名玩家，可以选自己。该玩家弃掉手牌，再抽一张。若弃掉 Blood Moon 或无牌可抽，该玩家出局。",
      "Choose a player, including yourself. They discard their hand and draw a card. If they discard Blood Moon or can’t draw, they’re out."
    ],
    [
      "获得一枚 Ward。直到你的下回合开始，其他玩家的 Omen 无法指定你，除非他们触发 Night Echo。",
      "Take a Ward token. Until your next turn, other players’ Omens can’t target you unless they trigger a Night Echo."
    ],
    [
      "选一名对手，暗中查看对方的手牌。",
      "Secretly look at another player’s hand."
    ],
    [
      "抽三张牌，牌堆不足时能抽几张就抽几张。从手中留一张，其余牌按你选择的顺序放回牌堆底。",
      "Draw three cards, or as many as are left. Keep one card from your hand and put the rest on the bottom of the deck in any order."
    ],
    [
      "选一名对手，与对方交换手牌。",
      "Trade hands with another player."
    ],
    [
      "与一名对手私下比较各自留牌的颜色，输家出局。同色平手。Dusk 胜 Dawn，Night 胜 Dusk，Dawn 胜 Night。Blood Moon 胜过所有颜色。",
      "Secretly compare the Hues of the cards you and your opponent kept. The loser is out. Matching Hues tie. Dusk beats Dawn, Night beats Dusk, and Dawn beats Night. Blood Moon beats every Hue."
    ],
    [
      "选一名对手，拿走对方的一张 Lore 放在自己面前。由你挑选，若对方没有 Lore 则无事发生。",
      "Choose another player and take one of their Lore cards. You choose which one. If they have none, nothing happens."
    ]
  ];
  const echoes = [
    [
      "结算后，查看牌堆顶牌和开局暗置的 Veil。若牌堆已空，只看 Veil。",
      "After the Omen, look at the top card of the deck and the face-down Veil. If the deck is empty, look only at the Veil."
    ],
    [
      "结算后，你可以用手牌交换暗置的 Veil。交换前不能偷看。",
      "After the Omen, you may swap your hand with the Veil without looking at it first."
    ],
    [
      "这次 Omen 可以指定受 Ward 保护的玩家。",
      "This Omen can target a player protected by Ward."
    ]
  ];

  // 只切换图解的语言，保留两张牌和网站自身的语言设置。
  let english = document.documentElement.lang === "en";
  const t = (zh, en) => english ? en : zh;
  root.innerHTML = `
    <div class="pairs-top">
      <div class="pairs-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor">
          <circle cx="24" cy="24" r="18"/>
          <path d="M1 24Q24 1 47 24Q24 47 1 24ZM24 1L29 19L47 24L29 29L24 47L19 29L1 24L19 19Z"/>
          <circle cx="24" cy="24" r="4" fill="currentColor"/>
        </svg>
        ENDSIGHT
      </div>
      <button type="button" class="pairs-lang"></button>
    </div>
    <h3 id="pairs-title"></h3>
    <p class="pairs-lead"></p>
    <div class="pairs-body">
      <div class="pairs-hand"></div>
      <div class="pairs-result" aria-live="polite" aria-atomic="true">
        <div class="pairs-sum">
          <div class="pairs-caption"></div>
          <div class="pairs-math"><b></b> + <b></b> = <b></b></div>
        </div>
        <div class="pairs-effect"></div>
        <p class="pairs-omen-text"></p>
        <div class="pairs-effect pairs-echo"></div>
        <p class="pairs-echo-text"></p>
      </div>
    </div>
    <div class="pairs-bottom">
      <button type="button" class="pairs-random"></button>
      <span></span>
    </div>`;

  const find = (selector) => root.querySelector(selector);
  const lang = find(".pairs-lang");
  const random = find(".pairs-random");
  const numbers = root.querySelectorAll(".pairs-math b");
  const hand = find(".pairs-hand");
  const echoLabel = find(".pairs-echo");

  // 原生单选组支持 Tab 切组、方向键切换，改点数时不重建控件。
  function addPicker(parent, name, choices, initial) {
    const group = document.createElement("div");
    group.className = "pairs-options";
    parent.appendChild(group);
    return choices.map((choice, index) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = name;
      input.value = choice;
      input.checked = index === initial;
      const caption = document.createElement("span");
      caption.textContent = choice;
      label.append(input, caption);
      group.appendChild(label);
      return input;
    });
  }

  const cards = [1, 3].map((initial, index) => {
    const slot = document.createElement("div");
    const image = document.createElement("img");
    image.width = 600;
    image.height = 800;
    image.loading = "lazy";
    slot.appendChild(image);
    hand.appendChild(slot);
    return {
      image,
      hue: addPicker(slot, "hue-" + index, hues, 0),
      number: addPicker(slot, "number-" + index, [0, 1, 2, 3, 4], initial)
    };
  });

  function render() {
    const [first, second] = cards.map((card, index) => {
      const hue = card.hue.findIndex(input => input.checked);
      const number = card.number.findIndex(input => input.checked);
      const name = hues[hue] + " " + number;
      if (card.image.alt !== name) {
        card.image.alt = name;
        card.image.src = new URL(hues[hue].toLowerCase() + "-" + number + ".webp", art).href;
      }
      numbers[index].textContent = number;
      numbers[index].dataset.hue = hues[hue];
      return { hue, number };
    });

    const total = first.number + second.number;
    const omen = omens[total];
    numbers[2].textContent = total;
    find(".pairs-effect").textContent = omen;
    find(".pairs-omen-text").textContent = t(...effects[total]);

    const same = first.hue === second.hue;
    echoLabel.classList.toggle("pairs-quiet", !same);
    echoLabel.textContent = same ? hues[first.hue] + " Echo" : t("没有 Echo", "No Echo");
    let extra;
    if (!same) {
      extra = t("两张牌颜色不同，只结算 " + omen + "。", "The Hues differ, so only " + omen + " takes effect.");
    } else if (hues[first.hue] === "Night" && (omen === "Ward" || omen === "Chart")) {
      extra = t(
        "Night Echo 允许无视 Ward 指定目标，但 " + omen + " 不指定玩家，所以这次没有额外变化。",
        "Night Echo bypasses Ward, but " + omen + " has no target, so its effect stays the same."
      );
    } else {
      extra = t(...echoes[first.hue]);
    }
    find(".pairs-echo-text").textContent = extra;
  }

  function localize() {
    root.lang = t("zh-CN", "en");
    lang.textContent = t("English", "中文");
    lang.lang = t("en", "zh-CN");
    find("h3").textContent = t("任选两张牌，看看会发生什么", "What happens when you play two cards?");
    find(".pairs-lead").textContent = t(
      "任选两张数字牌。点数之和决定 Omen，同色还会触发 Echo。这里演示基础规则，不计入 Lore 或 Afterimage，假设有可指定的对手。",
      "Pick two Glimmers. Their sum determines the Omen. Matching Hues trigger an Echo. This example assumes an eligible opponent and no modifiers from Lore or Afterimages."
    );
    find(".pairs-caption").textContent = t("打出的两张牌", "YOUR PAIR");
    random.textContent = t("⤨  随机组合", "⤨  Random pair");
    find(".pairs-bottom span").textContent = t(
      "每种数字牌都有三张，可以选择两张相同的牌。",
      "Each Glimmer has three copies, so you can pick the same one twice."
    );
    cards.forEach((card, index) => {
      const prefix = t("第" + (index + 1) + "张牌，", "Card " + (index + 1) + ", ");
      for (const input of [...card.hue, ...card.number]) {
        input.setAttribute("aria-label", prefix + input.value);
      }
    });
    render();
  }

  hand.addEventListener("change", render);
  lang.addEventListener("click", () => {
    english = !english;
    localize();
  });
  random.addEventListener("click", () => {
    // 每张牌各有 15 种选择。允许两张相同，排除当前组合。
    const [a, b] = cards.map(card =>
      card.hue.findIndex(i => i.checked) * 5 + card.number.findIndex(i => i.checked)
    );
    const current = a * 15 + b;
    let pair = Math.floor(Math.random() * 224);
    if (pair >= current) pair++;
    [Math.floor(pair / 15), pair % 15].forEach((value, index) => {
      cards[index].hue[Math.floor(value / 5)].checked = true;
      cards[index].number[value % 5].checked = true;
    });
    render();
  });

  localize();
  root.hidden = false;
  document.querySelector('a[href="#card-pairs"]:not([data-demo="match"])').hidden = false;
})();
