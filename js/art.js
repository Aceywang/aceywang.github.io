(() => {
  const PI = Math.PI;
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const fix = (n) => Math.round(n * 100) / 100;
  const point = (x, y, r, a) => [fix(x + r * Math.cos(a)), fix(y + r * Math.sin(a))].join(" ");
  const path = (d, width = 0.95, o = 0.6, style = "") =>
    '<path d="' + d + '" stroke-width="' + width + '" opacity="' + o + '" ' + style + "/>";
  const disk = (x, y, r, o = 0.5, fill = "none", w = 0.85) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    r +
    '" opacity="' +
    o +
    '" fill="' +
    fill +
    '" stroke-width="' +
    w +
    '"/>';
  const ellipse = (x, y, rx, ry, ang, o = 0.65, style = "") =>
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    rx +
    '" ry="' +
    ry +
    '" transform="rotate(' +
    ang +
    " " +
    x +
    " " +
    y +
    ')" opacity="' +
    o +
    '" stroke-width=".8" ' +
    style +
    "/>";
  const place = (x, y, content, params = "") =>
    '<g transform="translate(' + x + " " + y + ") " + params + '">' + content + "</g>";
  const a = (r, b, e, w = 1, o = 0.36, extra = "") =>
    path(
      "M" +
        point(0, 0, r, (b * PI) / 180) +
        " A" +
        r +
        " " +
        r +
        " 0 " +
        (e - b > 180 ? 1 : 0) +
        " 1 " +
        point(0, 0, r, (e * PI) / 180),
      w,
      o,
      extra
    );
  const star = (x, y, r, o = 1) =>
    place(
      x,
      y,
      '<path d="M0 -12Q.7 -1.55 9 0 Q.7 1.55 0 12 Q-.7 1.55 -9 0 Q-.7 -1.55 0 -12Z" fill="currentColor" stroke="none" opacity="' +
        o +
        '"/>',
      "scale(" + fix(r / 12) + ")"
    );
  const ticks = (n, ri, ro, start, delta, o) =>
    times(n, (i) =>
      path(
        "M" +
          point(0, 0, ri, ((start + delta * i) * PI) / 180) +
          "L" +
          point(0, 0, ro + (i % 5 === 0 ? 6 : 0), ((start + delta * i) * PI) / 180),
        i % 5 === 0 ? 1.05 : 0.7,
        i % 5 === 0 ? o + 0.17 : o
      )
    );
  const polar = (r, ang) => [fix(r * Math.cos((ang * PI) / 180)), fix(r * Math.sin((ang * PI) / 180))];
  const wrap = (i, s) =>
    '<div class="drawing d' +
    i +
    '"><svg viewBox="0 0 1440 380" fill="none" stroke="currentColor" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">' +
    s +
    "</svg></div>";
  let sky =
    ellipse(747, 200, 531, 164, -23, 0.17) +
    ellipse(747, 200, 546, 167, -23, 0.14) +
    ellipse(812, 201, 704, 140, 8, 0.14) +
    ellipse(797, 174, 152, 414, 53, 0.17) +
    path("M-20 350C175 178 355 439 774 192S1200 87 1490 6", 0.75, 0.2, 'stroke-dasharray="2 6"');
  const seal = place(
    792,
    207,
    disk(0, 0, 141, 0.19) +
      disk(0, 0, 148, 0.2) +
      disk(0, 0, 93, 0.25) +
      disk(0, 0, 61, 0.34) +
      disk(0, 0, 28, 0.43) +
      a(116, 122, 323, 1, 0.24) +
      ticks(76, 141, 146, 197, 1.99, 0.32) +
      ticks(47, 93, 97, 10, 3.6, 0.28) +
      path("M-62 0H62 M0 -108V108 M-38 -38L38 38 M-38 38L38 -38", 0.8, 0.34) +
      path("M0 -62L28 0 0 62 -28 0Z", 0.75, 0.66) +
      path("M0 -62L0 62 M-28 0L28 0", 0.6, 0.68) +
      star(0, 0, 16) +
      disk(0, -93, 4, 0.85, "currentColor") +
      disk(0, 93, 4, 0.8) +
      disk(0, -93, 8, 0.5) +
      star(61, 0, 4, 0.85) +
      star(-61, 0, 4, 0.85) +
      star(0, 62, 4, 0.9) +
      star(0, -62, 4, 0.9),
    "rotate(16)"
  );
  const stars = [
    [62, 126, 3],
    [183, 293, 4],
    [254, 112, 2],
    [362, 267, 5],
    [531, 98, 3.7],
    [612, 274, 2.7],
    [662, 121, 5],
    [973, 104, 4.3],
    [1213, 300, 4],
    [1355, 126, 2.6],
    [1397, 262, 5],
  ];
  const s0 =
    sky +
    seal +
    stars.map(([x, y, r]) => star(x, y, r, 0.78)).join("") +
    [
      [363, 312],
      [489, 106],
      [615, 253],
      [1143, 111],
      [1220, 270],
      [977, 64],
      [537, 306],
      [259, 268],
      [738, 76],
      [1323, 316],
    ]
      .map(([x, y], i) => disk(x, y, i % 2 === 0 ? 2 : 1, 0.48, "currentColor"))
      .join("");
  let stairs =
    times(32, (i) =>
      path(
        "M" + point(0, 0, 61, ((i * 5 + 80) * PI) / 180) + "L" + point(0, 0, 99, ((i * 5 + 80) * PI) / 180),
        0.85,
        0.35
      )
    ) +
    times(17, (i) =>
      path(
        "M" +
          point(0, 0, 111, ((i * 6 + 268) * PI) / 180) +
          "L" +
          point(0, 0, 151, ((i * 6 + 268) * PI) / 180),
        0.8,
        0.25
      )
    );
  const s1 =
    place(
      790,
      205,
      disk(0, 0, 176, 0.17) +
        disk(0, 0, 165, 0.13) +
        disk(0, 0, 111, 0.26) +
        disk(0, 0, 155, 0.2) +
        disk(0, 0, 99, 0.26) +
        disk(0, 0, 61, 0.22) +
        a(161, -79, 35, 1, 0.4) +
        a(151, 268, 364, 1.05, 0.42) +
        a(136, 6, 190, 0.78, 0.3, 'stroke-dasharray="3 7"') +
        ticks(100, 177, 182, -198, 3.6, 0.26) +
        stairs +
        path("M-370 0H-100M-61 0H-38M-5 38V143H27M0 -49V-165M150 0H440", 0.7, 0.2, 'stroke-dasharray="4 5"') +
        path(
          "M-459 94H-285V87H-144L-79 22 M-15 -36 V-104L42 -160H265 M20 41L100 121H373 M0 0h106l19 -20H274",
          0.8,
          0.31
        ) +
        a(37, 23, 337, 1.6, 0.75) +
        a(28, 36, 324, 1.2, 0.64) +
        disk(0, 0, 4.5, 0.85, "currentColor") +
        path("M0 0h42", 1.7, 0.96) +
        disk(42, 0, 3, 0.9, "currentColor") +
        disk(-15, -104, 3, 0.84, "currentColor") +
        disk(100, 121, 3, 0.84, "currentColor") +
        disk(0, 0, 55, 0.24)
    ) +
    place(50, 491, a(411, 202, 351, 0.9, 0.2) + a(385, 250, 335, 1, 0.2)) +
    place(1519, 384, a(317, 187, 358, 0.9, 0.19) + a(304, 187, 358, 0.8, 0.18));
  const cap =
    path("M-48 0C-50 -16 -25 -52 -1 -52C27 -52 48 -16 48 0C48 12 -49 12 -48 0Z", 1.2, 0.83) +
    path(
      "M-48 0C-45 -12 43 -12 48 0 M-8 2C-7 24 -14 48 -22 59 Q-4 66 17 60C10 43 4 19 7 1M-17 22Q0 29 13 22L6 16H-9Z",
      1.2,
      0.8
    ) +
    times(21, (i) => {
      const x = i * 4.25 - 42.5;
      return path(
        "M" +
          fix(x) +
          " " +
          fix(-6 + 6 * ((x * x) / 1950)) +
          " Q" +
          fix(x * 0.9) +
          " " +
          1 +
          " " +
          fix(x * 0.5) +
          " 6",
        0.74,
        0.48
      );
    }) +
    times(8, (i) => path("M" + (i * 1.55 - 6) + " 27q-2 17 " + (i * 3.9 - 14) + " 32", 0.7, 0.46)) +
    [
      [-26, -23, 3],
      [-12, -39, 3.7],
      [-4, -21, 3],
      [14, -32, 3.4],
      [30, -20, 2.3],
      [-16, -28, 1.2],
      [3, -38, 1.2],
      [20, -19, 1.4],
    ]
      .map(([x, y, r]) => ellipse(x, y, r * 1.3, r * 0.76, x, 0.86))
      .join("");
  const leaf =
    path("M0 0Q-11 -20 1 -48Q15 -19 0 0ZM0 0L1 -43", 0.93, 0.78) +
    times(7, (i) =>
      path(
        "M0 -" +
          (i * 4 + 5) +
          "l-" +
          fix(5.5 * Math.sin(((i + 1) * PI) / 8)) +
          " -8 M1 -" +
          (i * 4 + 5) +
          "l" +
          fix(5.5 * Math.sin(((i + 1) * PI) / 8)) +
          " -8",
        0.55,
        0.55
      )
    );
  const vine = (len) =>
    times(len, (i) => {
      let [x, y] = polar(102, i * 12 + 7);
      return place(x, y, leaf, "rotate(" + (i * 12 + 56) + ") scale(" + (0.63 - i * 0.026) + ")");
    });
  const s2 =
    place(
      791,
      203,
      disk(0, 0, 88, 0.35) +
        disk(0, 0, 92, 0.25) +
        disk(0, 0, 161, 0.23) +
        disk(0, 0, 173, 0.2) +
        a(102, 4, 163, 1, 0.5) +
        a(102, 184, 343, 1, 0.5) +
        ticks(70, 162, 167, 11, 5, 0.32) +
        vine(10) +
        '<g transform="rotate(180)">' +
        vine(10) +
        "</g>" +
        place(0, -7, cap, "rotate(-14) scale(.89)") +
        star(25, -65, 6) +
        star(-18, 71, 4) +
        star(-45, -38, 4)
    ) +
    place(234, 464, a(367, 182, 355, 0.7, 0.2) + a(377, 234, 330, 1, 0.17)) +
    place(1521, 354, a(354, 120, 323, 1, 0.27) + a(348, 120, 323, 1, 0.21)) +
    stars.map(([x, y, r]) => star(x, y, r, 0.54)).join("");
  let seed = 1222;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const s3 =
    times(190, (i) => {
      const x = fix(rnd() * 1440),
        y = fix(70 + rnd() * 293);
      const m = (x > 740 && x < 853) || y < 130 || y > 264 || x < 73 || x > 1344;
      if (!m) return "";
      return i % 7
        ? disk(x, y, 0.4 + rnd() * 0.65, 0.22 + rnd() * 0.54, "currentColor", 0)
        : star(x, y, rnd() * 4 + 2, 0.76);
    }) +
    place(
      794,
      200,
      disk(0, 0, 70, 0.41) +
        disk(0, 0, 79, 0.2) +
        disk(0, 0, 131, 0.26) +
        a(108, -32, 294, 1, 0.45, 'stroke-dasharray="1 6"') +
        ellipse(0, 0, 339, 96, -29, 0.34) +
        ellipse(0, 0, 362, 97, -29, 0.22) +
        ellipse(0, 0, 204, 64, 59, 0.26) +
        ticks(64, 72, 75, 0, 5.625, 0.26) +
        path(
          "M5 -33A36 36 0 1 0 33 17A30 30 0 0 1 5 -33Z",
          0.95,
          0.95,
          'fill="currentColor" fill-opacity=".75"'
        ) +
        star(19, -18, 10) +
        star(5, 0, 3.6) +
        star(37, -6, 3) +
        star(2, -79, 9) +
        star(0, 79, 7) +
        star(-70, 0, 5) +
        star(70, 0, 5) +
        star(-115, -61, 6) +
        disk(106, 76, 4, 0.88, "currentColor")
    ) +
    ellipse(714, -110, 805, 422, 2, 0.24) +
    ellipse(714, -110, 813, 432, 2, 0.2);
  const scene = document.querySelector(".drawings");
  const s4 =
    place(716, 188,
      disk(0, 0, 153, 0.21) + disk(0, 0, 161, 0.16) + ticks(144, 165, 177, 0, 2.5, 0.25) +
      path("M-186 0Q0 -152 186 0Q0 152 -186 0Z", 1.2, 0.42) +
      path("M-128 0Q0 -112 128 0Q0 112 -128 0Z", 1.2, 0.48) +
      disk(0, 0, 54, 0.35) + disk(0, 0, 43, 0.36) + ticks(36, 27, 38, 0, 10, 0.4) +
      path("M0 -29Q-16 0 0 29Q16 0 0 -29Z", 1.4, 0.62) +
      star(-206, 0, 6) + star(206, 0, 6) + star(0, -120, 6) + star(0, 120, 6)) +
    path("M-44 298Q188 -37 510 188Q332 418 -20 135 M922 188 Q1206 -58 1470 308 Q1110 381 922 188", 0.85, 0.22) +
    path("M-30 290Q194 -20 503 188 M928 188Q1196 -40 1472 324", 0.9, 0.25);
  const motifs = [s0, s1, s2, s3, s4];
  scene.innerHTML = scene.hasAttribute("data-motif")
    ? wrap(scene.dataset.motif, motifs[+scene.dataset.motif])
    : motifs.map((s, i) => wrap(i, s)).join("");
})();
