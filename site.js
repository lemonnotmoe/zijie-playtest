const FOREST_ENEMY_IDS = new Set(["bug", "leaf", "dog", "archer", "root", "thorn", "ghost", "dragon", "demon", "thunder"]);

const ENEMY_COPY = {
  bug: { role: "基础追压", action: "成群爬行并持续追踪，用数量压缩走位空间。", counter: "保持移动，从虫群缝隙中穿过。" },
  leaf: { role: "曲线填位", action: "像叶片随风摆动，以逐渐加大的横向幅度逼近。", counter: "观察摆动节奏，提前走向下一处空位。" },
  dog: { role: "改线突击", action: "盯准玩家后锁定方向，短暂蓄势再直线猛扑。", counter: "在前摇末段横移，利用扑空后的硬直反击。" },
  archer: { role: "远程封位", action: "主动维持射距，拉出瞄准线后射出高速箭矢。", counter: "沿侧向改线，或贴近迫使它中断射击。" },
  root: { role: "锁点控场", action: "锁定玩家脚下生长根线，留下持续危险区。", counter: "看到落点后立即离开，并绕开残留根线。" },
  thorn: { role: "放射封位", action: "停驻蓄力后环射尖刺，弹环会故意留出一个缺口。", counter: "读取高亮缺口，从弹幕空隙穿过。" },
  ghost: { role: "瞬时突变", action: "先消失，再从玩家附近的阴影落点重新现身。", counter: "远离预告落点，趁现身硬直集中输出。" },
  dragon: { role: "持续扇面", action: "昂首蓄息，随后锁定方向持续喷出锥形火团。", counter: "横移到龙的侧后方，避开吐息正面。" },
  demon: { role: "远程爆发", action: "袖中亮刀后，同时投出三枚高速飞刀。", counter: "远距离穿缝，或贴近后绕到其背面。" },
  snake: { role: "侧向压力", action: "先围绕玩家盘旋，再锁向发动突咬。", counter: "反向切圈，让锁定后的突进落空。" },
  wolf: { role: "协同包夹", action: "不直接追击，而是先跑向玩家侧后方再扑击。", counter: "主动换向，破坏狼群形成的包夹角。" },
  bat: { role: "高频扰动", action: "以折线飞行接近，并周期性高速俯冲掠过。", counter: "闪光锁线后小幅变向即可躲开。" },
  spider: { role: "地形控制", action: "停下织网，在预告落点留下持续减速区。", counter: "提前击杀，或把走位路线绕开蛛网。" },
  poison: { role: "持续封位", action: "行进时留下延迟生效的绿色毒迹。", counter: "不要沿着它走过的路径追逐。" },
  ice: { role: "软性控制", action: "发射三枚缓慢宽寒弹，命中会造成强减速。", counter: "辨认三线预警，从弹体之间穿过。" },
  thunder: { role: "节奏改线", action: "连续三次锁定玩家当前位置并降下雷击。", counter: "连续换向，逐一走出三个已经锁定的雷圈。" },
  shield: { role: "前排保护", action: "始终面向玩家举盾推进，正面承受的伤害大幅降低。", counter: "绕到背后，或使用溅射、连锁跨过正面防护。" },
  healer: { role: "后排支援", action: "寻找受伤友军，以绿色连线进行范围治疗。", counter: "优先击杀，或在治疗完成前打断连线。" },
  summoner: { role: "数量支援", action: "书写“召”字法阵，完成后唤出新的小虫。", counter: "在长前摇结束前优先处理召唤者。" },
  bomb: { role: "区域清退", action: "靠近玩家或死亡后膨胀闪烁，随后留下爆炸危险区。", counter: "远程击杀后仍要继续移动，避开二次爆炸。" },
};

const EFFECT_FORMATTERS = {
  damage_percent: (v) => `伤害 ${signedPercent(v)}`,
  projectile_radius_percent: (v) => `弹体 ${signedPercent(v)}`,
  projectile_count: (v) => `额外弹体 +${v}`,
  spread_degrees: (v) => `展开角 ${v}°`,
  health_regen: (v) => `回复 +${v}/s`,
  damage_reduction: (v) => `减伤 +${percent(v)}`,
  pierce: (v) => `贯穿 +${v}`,
  fire_flat: (v) => `命中火伤 +${v}`,
  burn_damage: (v) => `灼烧 ${v} 点`,
  burn_duration: (v) => `灼烧 ${v} 秒`,
  splash_radius: (v) => `溅射半径 ${v}`,
  splash_ratio: (v) => `溅射伤害 ${percent(v)}`,
  execute_threshold: (v) => `处决阈值 ${percent(v)}`,
  attack_rate_percent: (v) => `攻速 ${signedPercent(v)}`,
  crit_chance: (v) => `暴击 ${signedPercent(v)}`,
  attack_range_percent: (v) => `索敌距离 ${signedPercent(v)}`,
  projectile_speed_percent: (v) => `弹速 ${signedPercent(v)}`,
  slow_strength: (v) => `减速 ${percent(v)}`,
  slow_duration: (v) => `减速 ${v} 秒`,
  corrosion_damage: (v) => `腐蚀 ${v} 点`,
  corrosion_duration: (v) => `腐蚀 ${v} 秒`,
  guard: (v) => `护盾层 +${v}`,
  knockback: (v) => `击退 +${v}`,
  crit_multiplier_bonus: (v) => `暴伤 ${signedPercent(v)}`,
  flat_damage: (v) => `固定伤害 +${v}`,
  chain_targets: (v) => `连锁 ${v} 个目标`,
  chain_ratio: (v) => `连锁伤害 ${percent(v)}`,
  move_speed_percent: (v) => `移速 ${signedPercent(v)}`,
  max_health_flat: (v) => `生命 +${v}`,
  echo_count: (v) => `回声 ${v} 轮`,
  echo_ratio: (v) => `回声伤害 ${percent(v)}`,
  echo_delay: (v) => `回声延迟 ${v} 秒`,
  echo_delay_step: (v) => `轮次间隔 ${v} 秒`,
  pulse_damage: (v) => `周期伤害 ${v}`,
  pulse_radius: (v) => `周期半径 ${v}`,
  pulse_interval: (v) => `每 ${v} 秒触发`,
  pickup_radius_percent: (v) => `拾取半径 ${signedPercent(v)}`,
};

const KIND_OPTIONS = [
  ["all", "全部"],
  ["part", "散件"],
  ["body", "本体"],
  ["orbit", "能力字"],
  ["companion", "人系伴生"],
];

const TIER_OPTIONS = [
  ["all", "全部阶级"],
  ["0", "基础"],
  ["1", "1 阶"],
  ["2", "2 阶"],
  ["3", "3 阶"],
];

const atlasState = { query: "", kind: "all", tier: "all" };

function percent(value) {
  return `${Math.round(value * 100)}%`;
}

function signedPercent(value) {
  const number = Math.round(value * 100);
  return `${number >= 0 ? "+" : ""}${number}%`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function chips(items) {
  if (!items.length) return "";
  return `<div class="atlas-chips">${items.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}</div>`;
}

function recipeFor(glyph, glyphById) {
  const parts = Object.entries(glyph.requirements ?? {}).map(([part, count]) => (count > 1 ? `${part}×${count}` : part));
  const upgrade = glyph.upgrade_from ? glyphById.get(glyph.upgrade_from) : null;
  return `${upgrade ? `${upgrade} + ` : ""}${parts.join(" + ")} → ${glyph.char}`;
}

function glyphEffectDetails(glyph) {
  const details = [];
  if (glyph.size_multiplier !== undefined && glyph.size_multiplier !== 1) details.push(`弹体 ×${glyph.size_multiplier}`);
  if (glyph.damage_multiplier !== undefined && glyph.damage_multiplier !== 1) details.push(`伤害 ×${glyph.damage_multiplier}`);
  if (glyph.projectile_speed_multiplier !== undefined && glyph.projectile_speed_multiplier !== 1) details.push(`弹速 ×${glyph.projectile_speed_multiplier}`);
  if (glyph.attack_rate_multiplier !== undefined && glyph.attack_rate_multiplier !== 1) details.push(`攻速 ×${glyph.attack_rate_multiplier}`);
  if (glyph.projectile_pierce) details.push(`贯穿 +${glyph.projectile_pierce}`);
  if (glyph.strike_damage) details.push(`追加墨击 ${glyph.strike_damage}`);
  if (glyph.strike_radius) details.push(`墨击半径 ${glyph.strike_radius}`);
  if (glyph.strike_delay) details.push(`墨击延迟 ${glyph.strike_delay} 秒`);
  if (glyph.stationary_regen) details.push(`静止回复 +${glyph.stationary_regen}/s`);
  for (const [key, value] of Object.entries(glyph.effects ?? {})) {
    const formatter = EFFECT_FORMATTERS[key];
    details.push(formatter ? formatter(value) : `${key} ${value}`);
  }
  return details;
}

function partDetails(part) {
  const details = [part.note];
  if (part.max_health_flat) details.push(`生命 +${part.max_health_flat}`);
  if (part.pickup_radius_percent) details.push(`拾取半径 ${signedPercent(part.pickup_radius_percent)}`);
  if (part.corrosion_duration) details.push(`腐蚀 ${part.corrosion_duration} 秒`);
  if (part.slow_duration) details.push(`减速 ${part.slow_duration} 秒`);
  if (part.splash_radius) details.push(`溅射半径 ${part.splash_radius}`);
  if (part.splash_ratio) details.push(`溅射伤害 ${percent(part.splash_ratio)}`);
  return [...new Set(details)];
}

function monsterSpecials(enemy) {
  const p = enemy.params ?? {};
  switch (enemy.id) {
    case "dog": return [`前摇 ${p.telegraph} 秒`, `冲锋速度 ×${p.dash_speed_ratio}`];
    case "archer": return [`射程 ${p.attack_range}`, `箭伤 ${p.projectile_damage}`];
    case "root": return [`危险区半径 ${p.hazard_radius}`, `区域伤害 ${p.hazard_damage}`];
    case "thorn": return [`蓄力 ${p.telegraph} 秒`, `尖刺伤害 ${p.projectile_damage}`];
    case "ghost": return [`瞬移距离 ${p.teleport_distance}`, `冷却 ${p.cooldown} 秒`];
    case "dragon": return [`吐息 ${p.cone_degrees}°`, `火团伤害 ${p.projectile_damage}`, `间隔 ${p.breath_interval} 秒`];
    case "demon": return [`飞刀伤害 ${p.projectile_damage}`, `飞刀速度 ${p.projectile_speed}`];
    case "snake":
    case "wolf":
    case "bat": return [`突进速度 ×${p.dash_speed_ratio}`, `冷却 ${p.cooldown} 秒`];
    case "spider": return [`蛛网 ${p.hazard_duration} 秒`, `减速 ${percent(p.slow_strength)}`];
    case "poison": return [`毒迹 ${p.hazard_duration} 秒`, `伤害 ${p.hazard_damage}/s`];
    case "ice": return [`寒弹伤害 ${p.projectile_damage}`, `蓄力 ${p.telegraph} 秒`];
    case "thunder": return [`雷圈半径 ${p.hazard_radius}`, `单次伤害 ${p.hazard_damage}`];
    case "shield": return [`正面减伤 ${percent(p.front_reduction)}`];
    case "healer": return [`治疗 ${p.heal_amount}`, `支援半径 ${p.support_range}`];
    case "summoner": return [`召唤 ${p.summon_count} 只虫`, `冷却 ${p.cooldown} 秒`];
    case "bomb": return [`爆炸半径 ${p.hazard_radius}`, `爆炸伤害 ${p.hazard_damage}`];
    default: return [];
  }
}

function isCompanion(glyph) {
  return String(glyph.id || "").startsWith("orbit_companion_");
}

function tierName(tier) {
  return tier === 0 ? "基础" : `${tier} 阶`;
}

function renderGlyphCard(glyph, kind, glyphById) {
  const companion = isCompanion(glyph);
  const details = glyphEffectDetails(glyph);
  return `
    <article class="atlas-card glyph-card">
      <div class="atlas-card-head">
        <span class="atlas-glyph" aria-hidden="true">${escapeHtml(glyph.char)}</span>
        <div>
          <p class="atlas-card-type">${kind} · ${tierName(glyph.tier)}</p>
          <h3>${escapeHtml(glyph.char)}</h3>
        </div>
        ${companion ? '<span class="companion-badge">人系伴生</span>' : ""}
      </div>
      <p class="atlas-recipe">${escapeHtml(recipeFor(glyph, glyphById))}</p>
      <p class="atlas-card-copy">${escapeHtml(glyph.note)}</p>
      ${chips(details)}
    </article>
  `;
}

function renderPartCard(part) {
  return `
    <article class="atlas-card part-card">
      <div class="atlas-card-head">
        <span class="atlas-glyph" aria-hidden="true">${escapeHtml(part.display)}</span>
        <div>
          <p class="atlas-card-type">散件被动</p>
          <h3>${escapeHtml(part.display)}</h3>
        </div>
      </div>
      <p class="atlas-recipe">未合入完整字时生效，最多计算 5 枚</p>
      <p class="atlas-card-copy">${escapeHtml(part.note)}</p>
      ${chips(partDetails(part))}
    </article>
  `;
}

function renderMonsterCard(enemy) {
  const copy = ENEMY_COPY[enemy.id] ?? { role: enemy.behavior, action: "字义行为已接入全局目录。", counter: "观察前摇后再决定走位。" };
  const isForest = FOREST_ENEMY_IDS.has(enemy.id);
  return `
    <article class="atlas-card monster-card">
      <div class="atlas-card-head">
        <span class="atlas-glyph enemy-glyph" aria-hidden="true">${escapeHtml(enemy.char)}</span>
        <div>
          <p class="atlas-card-type">${escapeHtml(copy.role)}</p>
          <h3>${escapeHtml(enemy.char)}</h3>
        </div>
        <span class="availability ${isForest ? "is-live" : ""}">${isForest ? "森之章登场" : "全局目录"}</span>
      </div>
      <p class="atlas-card-copy">${escapeHtml(copy.action)}</p>
      <p class="counter-copy"><strong>应对：</strong>${escapeHtml(copy.counter)}</p>
      ${chips([
        `生命 ${enemy.hp}`,
        `移速 ${Math.round(enemy.move_speed_ratio * 100)}%`,
        `接触伤害 ${enemy.contact_damage}`,
        `威胁 ${enemy.threat_cost}`,
        ...monsterSpecials(enemy),
      ])}
    </article>
  `;
}

function subsection(title, count, total, cards) {
  if (!cards.length) return "";
  return `
    <div class="atlas-subsection">
      <div class="atlas-subhead"><h3>${escapeHtml(title)}</h3><span>${count} / ${total}</span></div>
      <div class="atlas-grid">${cards.join("")}</div>
    </div>
  `;
}

function matchesQuery(haystack, query) {
  if (!query) return true;
  return haystack.toLowerCase().includes(query);
}

function renderAtlas(catalog, enemies) {
  const query = atlasState.query.trim().toLowerCase();
  const glyphById = new Map([...catalog.bodies, ...catalog.orbits].map((glyph) => [glyph.id, glyph.char]));
  const parts = catalog.parts ?? [];
  const bodies = catalog.bodies ?? [];
  const orbits = catalog.orbits ?? [];
  const companionOrbits = orbits.filter(isCompanion);
  const commonOrbits = orbits.filter((glyph) => !isCompanion(glyph));

  const glyphVisible = (glyph) => {
    if (atlasState.tier !== "all" && glyph.tier !== Number(atlasState.tier)) return false;
    return matchesQuery([glyph.char, glyph.note, recipeFor(glyph, glyphById), ...glyphEffectDetails(glyph)].join(" "), query);
  };
  const partVisible = (part) => atlasState.tier === "all" && matchesQuery([part.display, part.note, ...partDetails(part)].join(" "), query);
  const enemyVisible = (enemy) => {
    const copy = ENEMY_COPY[enemy.id] ?? {};
    return matchesQuery([enemy.char, copy.role, copy.action, copy.counter, ...monsterSpecials(enemy)].join(" "), query);
  };

  const showParts = atlasState.kind === "all" || atlasState.kind === "part";
  const showBodies = atlasState.kind === "all" || atlasState.kind === "body";
  const showOrbits = atlasState.kind === "all" || atlasState.kind === "orbit" || atlasState.kind === "companion";
  const visibleParts = showParts ? parts.filter(partVisible) : [];
  const visibleBodies = showBodies ? bodies.filter(glyphVisible) : [];
  const visibleCompanions = showOrbits && atlasState.kind !== "orbit" ? companionOrbits.filter(glyphVisible) : [];
  const visibleCommon = showOrbits && atlasState.kind !== "companion" ? commonOrbits.filter(glyphVisible) : [];
  const visibleEnemies = enemies.filter(enemyVisible);

  const formEmpty = visibleParts.length + visibleBodies.length + visibleCompanions.length + visibleCommon.length === 0;
  const root = document.getElementById("atlas-root");
  root.innerHTML = `
    <section class="atlas-section" id="forms" aria-labelledby="forms-title">
      <div class="atlas-section-heading">
        <div><p class="section-kicker">FORM ROUTES</p><h2 id="forms-title">合字效果</h2></div>
        <p>散件提供小额被动；本体一次只能保留一个；能力字围绕本体旋转并叠加生效。相同配方只要还有多余部首，仍可继续合成人系伴生字。</p>
      </div>
      ${subsection("散件被动", visibleParts.length, parts.length, visibleParts.map(renderPartCard))}
      ${subsection("人系本体", visibleBodies.length, bodies.length, visibleBodies.map((glyph) => renderGlyphCard(glyph, "本体", glyphById)))}
      ${subsection("人系伴生能力字", visibleCompanions.length, companionOrbits.length, visibleCompanions.map((glyph) => renderGlyphCard(glyph, "伴生能力字", glyphById)))}
      ${subsection("环绕能力字", visibleCommon.length, commonOrbits.length, visibleCommon.map((glyph) => renderGlyphCard(glyph, "能力字", glyphById)))}
      ${formEmpty ? '<p class="atlas-empty">没有找到符合条件的合字。</p>' : ""}
    </section>
    <section class="atlas-section enemy-section" id="enemies" aria-labelledby="enemies-title">
      <div class="atlas-section-heading">
        <div><p class="section-kicker">GLYPH ENEMIES</p><h2 id="enemies-title">字义敌怪</h2></div>
        <p>森之章正式投放 10 类，避免同时教学过多规则；其余敌怪已进入全局目录，供后续章节使用。</p>
      </div>
      <div class="atlas-grid monster-grid">${visibleEnemies.map(renderMonsterCard).join("")}</div>
      ${visibleEnemies.length === 0 ? '<p class="atlas-empty">没有找到符合条件的敌怪。</p>' : ""}
    </section>
    <section class="boss-section" aria-labelledby="boss-title">
      <div class="boss-mark" aria-hidden="true">魇</div>
      <div class="boss-copy">
        <p class="section-kicker">FOREST CHAPTER BOSS</p>
        <h2 id="boss-title">木魇</h2>
        <p>森之章终局 Boss。以三阶段追击与弹幕逐步抬高空间压力，并在跨越血线时召来叶、木与刺改变战场结构。</p>
        ${chips(["生命 6000", "接触伤害 28", "10 发基础弹幕", "弹幕伤害 16", "66% / 33% 转阶段", "召唤叶、木、刺"])}
      </div>
      <aside>
        <strong>读招重点</strong>
        <p>蓄力 0.75 秒后释放弹幕。阶段越深，弹幕间隔越短、弹量与瞄准弹越多；清理召唤物与持续走位同样重要。</p>
      </aside>
    </section>
  `;
}

function renderFilterRow(elementId, options, current, onPick) {
  const row = document.getElementById(elementId);
  row.innerHTML = options.map(([value, label]) => (
    `<button type="button" class="${current === value ? "is-active" : ""}" data-value="${value}">${label}</button>`
  )).join("");
  row.onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    onPick(button.dataset.value);
  };
}

function startPlay() {
  const poster = document.getElementById("game-poster");
  const viewport = document.querySelector(".game-viewport");
  const fullscreenBtn = document.getElementById("fullscreen-btn");
  if (!poster || poster.dataset.started === "true") {
    document.getElementById("playtest")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  poster.dataset.started = "true";
  const iframe = document.createElement("iframe");
  iframe.src = "./game/index.html";
  iframe.title = "《字劫》MVP-03 浏览器试玩";
  iframe.allow = "autoplay; fullscreen";
  iframe.allowFullscreen = true;
  viewport.replaceChildren(iframe);
  fullscreenBtn.hidden = false;
  fullscreenBtn.onclick = async () => {
    if (iframe.requestFullscreen) await iframe.requestFullscreen();
  };
  document.getElementById("playtest")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function boot() {
  document.querySelectorAll("[data-start-play]").forEach((button) => {
    button.addEventListener("click", startPlay);
  });

  const [catalog, enemyCatalog] = await Promise.all([
    fetch("./data/glyph_catalog.json").then((response) => response.json()),
    fetch("./data/glyph_enemy_catalog.json").then((response) => response.json()),
  ]);
  const enemies = enemyCatalog.enemies ?? [];
  const redraw = () => renderAtlas(catalog, enemies);

  const bindFilters = () => {
    renderFilterRow("kind-filters", KIND_OPTIONS, atlasState.kind, (value) => {
      atlasState.kind = value;
      bindFilters();
      redraw();
    });
    renderFilterRow("tier-filters", TIER_OPTIONS, atlasState.tier, (value) => {
      atlasState.tier = value;
      bindFilters();
      redraw();
    });
  };
  bindFilters();
  document.getElementById("atlas-query").addEventListener("input", (event) => {
    atlasState.query = event.target.value;
    redraw();
  });
  redraw();
}

boot().catch((error) => {
  document.getElementById("atlas-root").innerHTML = `<p class="atlas-empty">图鉴加载失败：${escapeHtml(error.message)}</p>`;
});
