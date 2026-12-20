/* =========================================================
   网站使用的外部链接。中文视频填入有效的 BV 链接后会优先使用。

   - 把链接粘贴到对应的引号里，保存，刷新网页即可。
   - 对应的外部入口在链接留空时会隐藏。
   - LinkedIn 留空时，底部直接不显示这一项。
   ========================================================= */
window.SITE_LINKS = {
  // Circuit Confession 主录像（YouTube，设为不公开），英文页使用。
  // 例如 "https://www.youtube.com/watch?v=xxxxxxxxxxx" 或 "https://youtu.be/xxxxxxxxxxx"
  youtube: "https://youtu.be/WHIrLwgOJdg",

  // Circuit Confession 主录像（哔哩哔哩），中文页优先使用。缺少有效 BV 号时自动使用上面的 YouTube 录像。
  // 例如 "https://www.bilibili.com/video/BVxxxxxxxxxx"（要带 BV 号的完整链接，b23.tv 短链接认不出来）
  bilibili: "",

  // Circuit Confession 的 Windows 试玩版下载页
  circuitDemo: "https://acey-wang.itch.io/circuit-confession",

  // Bitter Banquet 在 itch.io 的试玩页
  itch: "https://acey-wang.itch.io/bitter-banquet",

  // 饥忆的浏览器试玩页
  famnesia: "https://acey-wang.itch.io/famnesia",

  // 底部的 LinkedIn 个人主页
  linkedin: "https://www.linkedin.com/in/acey-wang"
};
