var CONFIG = {
    // --- 1. 基础属性 ---
    NPC_NORMAL_WALK_SPEED: 4,        // NPC 正常移动速度
    DESPAWN_DELAY_SEC: 60,           // 脱战后自动销毁倒计时 (秒)

    // --- 2. 飞戳 (极速冲锋) ---
    DASH_COOLDOWN_SEC: 15,           // 冲锋技能 CD (秒)
    DASH_INTENSITY: 2.5,             // 推力强度 (极速冲锋)
    DASH_DURATION_TICKS: 5,          // 持续时间 (保持总冲锋距离约为 20 格)
    DASH_DAMAGE: 25,                 // 冲锋命中直接伤害
    DASH_WARNING_TICKS: 16,          // 蓄力预警时间 (Ticks，20 Ticks = 1秒)
    DASH_RECT_WIDTH: 1.5,            // 冲锋矩形预警框宽度 (格)

    // --- 3. 沙尘暴 ---
    SANDSTORM_RADIUS: 14.0,          // 沙尘暴影响与粒子覆盖半径 (格)
    SANDSTORM_PARTICLE_COUNT: 250,    // 沙尘暴粒子数量
    SANDSTORM_DAMAGE: 5,             // 沙尘暴每 0.5 秒对玩家造成的伤害
    SANDSTORM_DAMAGE_REDUCE: 0.80,   // Boss 处于沙暴中的减伤比例 (0.80 表示 80% 减伤)
    SANDSTORM_DURATION_SEC: 10,      // 沙尘暴持续时间 (秒)
    SANDSTORM_HP_PERCENT: [0.85, 0.70, 0.55, 0.40, 0.25], // 5次血线触发沙尘暴

    // --- 4. 地震波 ---
    EPICENTER_HP_PERCENT: 0.20,      // 触发大招的血量百分比 (0.20 表示 20% 血量)
    EPICENTER_CHARGING_STEPS: 4,     // 蓄力前摇波次 (每波 0.5秒，4波 = 2秒)
    EPICENTER_TOTAL_STEPS: 18,       // 大招总执行波次 (18波 = 9秒)
    EPICENTER_BASE_RADIUS: 3.0,      // 冲击波初始半径 (格)
    EPICENTER_RADIUS_GROWTH: 2.2,    // 冲击波每 0.5 秒扩大半径 (格)
    EPICENTER_DAMAGE: 14,            // 冲击波每波伤害

    // --- 5. 腐蚀毒 ---
    CAUSTIC_POISON_DURATION_SEC: 5,  // 毒素附着持续时间 (秒)
    CAUSTIC_EXPLOSION_DAMAGE: 18,    // 毒素死爆/到期爆炸造成的伤害
    CAUSTIC_EXPLOSION_RADIUS: 4.0    // 毒素死爆影响半径 (格)
};


var STATE = {
    NORMAL: 0,
    DASH: 1,
    EPICENTER: 2
};

var TIMERS = {
    DASH_TICK: 1,     // 冲锋逐 Tick 执行器 (0 间隔 = 每 1 Tick)
    SANDSTORM: 2,     // 沙尘暴时间轴 (0 间隔 = 每 1 Tick 判断隐身)
    EPICENTER: 3,     // 大招时间轴 (10 间隔 = 每 10 Ticks / 0.5s)
    DESPAWN: 4        // 脱战销毁时间轴
};

var state = STATE.NORMAL;
var dash_cd = 0;               // 冲锋 CD 计数器 (单位: 0.5秒)
var dash_tick = 0;             // 冲锋逐 Tick 帧计数
var dash_vector = null;        // 冲锋方向向量

var hp_triggers_used = {};     // 记录已触发的沙暴血量阈值
var hp_20_used = false;        // 记录大招是否已触发

var orig_speed = CONFIG.NPC_NORMAL_WALK_SPEED;
var orig_melee = 10;

var sandstorm_pos = null;      // 沙尘暴中心坐标 (标准的 IPos 对象)
var sandstorm_ticks = 0;       // 沙尘暴内部 Tick 计数
var epicenter_step = 0;


function init(e) {
    var npc = e.npc;

    state = STATE.NORMAL;
    dash_cd = 0;
    dash_tick = 0;
    dash_vector = null;

    hp_triggers_used = {};
    hp_20_used = false;
    sandstorm_pos = null;
    sandstorm_ticks = 0;
    epicenter_step = 0;

    orig_speed = CONFIG.NPC_NORMAL_WALK_SPEED;
    orig_melee = npc.stats.getMelee().getStrength();

    npc.ai.setWalkingSpeed(CONFIG.NPC_NORMAL_WALK_SPEED);
    npc.display.setVisible(0);
    clearAllSkillTimers(npc);
}


function tick(e) {
    var npc = e.npc;

    // A. 被动毒素更新
    processCausticPoison(npc);

    // B. 大招状态拦截
    if (state === STATE.EPICENTER) return;

    // C. 冲锋 CD 递减
    if (dash_cd > 0) dash_cd--;

    // D. 血量阈值技能检查
    var hpPercent = npc.getHealth() / npc.getMaxHealth();

    // 1. 触发大招
    if (hpPercent <= CONFIG.EPICENTER_HP_PERCENT && !hp_20_used) {
        hp_20_used = true;
        triggerEpicenter(npc);
        return;
    }

    // 2. 触发沙尘暴
    for (var i = 0; i < CONFIG.SANDSTORM_HP_PERCENT.length; i++) {
        var threshold = CONFIG.SANDSTORM_HP_PERCENT[i];
        if (hpPercent <= threshold && !hp_triggers_used[threshold]) {
            hp_triggers_used[threshold] = true;
            triggerSandstorm(npc);
            break;
        }
    }

    // E. 物理冲锋触发检查
    var inSandstorm = false;
    if (npc.getTimers().has(TIMERS.SANDSTORM) && sandstorm_pos) {
        if (getDistance(npc.getPos(), sandstorm_pos) <= CONFIG.SANDSTORM_RADIUS) {
            inSandstorm = true;
        }
    }

    if (dash_cd <= 0 && state === STATE.NORMAL && npc.getAttackTarget() != null && !inSandstorm) {
        triggerDash(npc);
    }
}


function timer(e) {
    var npc = e.npc;
    var timerId = e.id;

    // ----------------------------------------------------
    // Timer 1: 飞戳冲锋 (每 1 Tick 运行)
    // ----------------------------------------------------
    if (timerId === TIMERS.DASH_TICK) {
        var target = npc.getAttackTarget();
        if (!target) {
            stopDashSkill(npc);
            return;
        }

        // 1. 前摇蓄力开始 (第 0 Tick)
        if (dash_tick === 0) {
            npc.ai.setWalkingSpeed(0); // 原地锁定
            sendSubtitleNotice(npc, "沙王即将释放飞戳！", "red");
        }

        // 2. 蓄力期间：预警矩形每 Tick 动态跟随当前 target 位置
        if (dash_tick < CONFIG.DASH_WARNING_TICKS) {
            var dx = target.getX() - npc.getX();
            var dz = target.getZ() - npc.getZ();
            var len = Math.sqrt(dx * dx + dz * dz);
            
            if (len > 0) {
                var ux = dx / len;
                var uz = dz / len;
                var totalDashDist = CONFIG.DASH_INTENSITY * CONFIG.DASH_DURATION_TICKS;
                
                // 实时绘制指向 target 的预警地毯
                spawnSolidRectangularWarning(npc.getWorld(), npc.getPos(), ux, uz, totalDashDist, CONFIG.DASH_RECT_WIDTH);
            }
        }

        // 3. 预警结束，开始冲刺的关键 Tick：锁定此时此刻 Target 的坐标！
        if (dash_tick === CONFIG.DASH_WARNING_TICKS) {
            var dx = target.getX() - npc.getX();
            var dz = target.getZ() - npc.getZ();
            var len = Math.sqrt(dx * dx + dz * dz);

            if (len > 0) {
                var ux = dx / len;
                var uz = dz / len;
                dash_vector = [ux * CONFIG.DASH_INTENSITY, 0, uz * CONFIG.DASH_INTENSITY];
            } else {
                dash_vector = [0, 0, 0];
            }

            // 爆发音效、大量浓烟特效、进入隐形状态
            var pPos = npc.getPos();
            npc.getWorld().playSoundAt(pPos, "minecraft:entity.horse.gallop", 1.5, 1.2);
            npc.getWorld().spawnParticle("largeexplode", pPos.x, pPos.y + 1, pPos.z, 0.5, 0.5, 0.5, 0.05, 5);
            npc.getWorld().spawnParticle("smoke", pPos.x, pPos.y + 1, pPos.z, 0.8, 0.8, 0.8, 0.05, 30);
            
            // 开启隐形
            npc.display.setVisible(1);
        }

        // 4. 冲锋爆发位移阶段
        var dashEndTick = CONFIG.DASH_WARNING_TICKS + CONFIG.DASH_DURATION_TICKS;
        if (dash_tick >= CONFIG.DASH_WARNING_TICKS && dash_tick <= dashEndTick) {
            if (dash_vector) {
                npc.setMotionX(dash_vector[0]);
                npc.setMotionZ(dash_vector[2]);

                var pos = npc.getPos();
                // 冲刺拖尾烟雾粒子
                for (var k = 0; k < 5; k++) {
                    var rx = (Math.random() - 0.5) * 1.2;
                    var rz = (Math.random() - 0.5) * 1.2;
                    npc.getWorld().spawnParticle("cloud", pos.x + rx, pos.y + 0.1, pos.z + rz, -dash_vector[0] * 0.2, 0.12, -dash_vector[2] * 0.2, 0.05, 2);
                    npc.getWorld().spawnParticle("smoke", pos.x + rx, pos.y + 0.2, pos.z + rz, 0, 0.08, 0, 0.02, 2);
                }

                var hitPlayers = getPlayersInRadius(npc.getWorld(), pos, 2.0);
                for (var h = 0; h < hitPlayers.length; h++) {
                    hitPlayers[h].damage(CONFIG.DASH_DAMAGE);
                    hitPlayers[h].setMotionY(1); // 击飞
                    hitPlayers[h].addPotionEffect(2, 2, 2, true);
                }
            }
        }

        // 5. 冲锋收尾：解除隐形并恢复常态
        if (dash_tick >= dashEndTick + 1) {
            stopDashSkill(npc);
            return;
        }

        dash_tick++;
    }

    // ----------------------------------------------------
    // Timer 2: 隐蔽沙尘暴 (每 1 Tick 运行)
    // ----------------------------------------------------
    if (timerId === TIMERS.SANDSTORM) {
        var maxSandstormTicks = CONFIG.SANDSTORM_DURATION_SEC * 20;
        
        if (sandstorm_ticks < maxSandstormTicks && sandstorm_pos) {
            
            // A. 每 1 Tick 实时更新隐身状态
            if (getDistance(npc.getPos(), sandstorm_pos) <= CONFIG.SANDSTORM_RADIUS) {
                npc.display.setVisible(1); // 位于沙暴内：隐身
            } else {
                npc.display.setVisible(0); // 跑出沙暴外：显形
            }

            // B. 每 2 Ticks 渲染粒子
            if (sandstorm_ticks % 2 === 0) {
                spawnSandstormParticles(npc.getWorld(), sandstorm_pos, CONFIG.SANDSTORM_RADIUS, CONFIG.SANDSTORM_PARTICLE_COUNT);
            }
            
            // C. 每 10 Ticks (0.5s) 造成伤害
            if (sandstorm_ticks % 10 === 0) {
                var players = getPlayersInRadius(npc.getWorld(), sandstorm_pos, CONFIG.SANDSTORM_RADIUS);
                for (var i = 0; i < players.length; i++) {
                    players[i].damage(CONFIG.SANDSTORM_DAMAGE);
                }
            }
            sandstorm_ticks++;
        } else {
            npc.getTimers().stop(TIMERS.SANDSTORM);
            npc.display.setVisible(0);
        }
    }

    // ----------------------------------------------------
    // Timer 3: 地震波大招 (每 10 Ticks / 0.5 秒)
    // ----------------------------------------------------
    if (timerId === TIMERS.EPICENTER) {
        var pos = npc.getPos();

        // 蓄力前摇
        if (epicenter_step < CONFIG.EPICENTER_CHARGING_STEPS) {
            spawnChargingParticles(npc.getWorld(), pos);
            npc.getWorld().playSoundAt(pos, "minecraft:entity.dragon_fireball.explode", 1.0, 0.5);
        } 
        // 冲击波爆发
        else if (epicenter_step >= CONFIG.EPICENTER_CHARGING_STEPS && epicenter_step < CONFIG.EPICENTER_TOTAL_STEPS) {
            var pulseWave = epicenter_step - (CONFIG.EPICENTER_CHARGING_STEPS - 1);
            var radius = CONFIG.EPICENTER_BASE_RADIUS + (pulseWave * CONFIG.EPICENTER_RADIUS_GROWTH);
            
            // 渲染动态密度的震波球体粒子（含 end_rod 与 cloud）
            spawnSphereParticles(npc.getWorld(), pos, radius);
            npc.getWorld().playSoundAt(pos, "minecraft:entity.generic.explode", 0.8, 0.8);

            // 修改后：内径永远是0，以 Boss 为中心的实心圆全域判定
            var hitPlayers = getPlayersInRadius(npc.getWorld(), pos, radius);
            for (var i = 0; i < hitPlayers.length; i++) {
                hitPlayers[i].damage(CONFIG.EPICENTER_DAMAGE);
                hitPlayers[i].addPotionEffect(2, 2, 2, true);
            }
        } 
        // 大招收尾
        else {
            npc.getTimers().stop(TIMERS.EPICENTER);
            npc.ai.setWalkingSpeed(CONFIG.NPC_NORMAL_WALK_SPEED);
            npc.stats.getMelee().setStrength(orig_melee);
            state = STATE.NORMAL;
        }
        
        epicenter_step++;
    }

    // ----------------------------------------------------
    // Timer 4: 脱战销毁
    // ----------------------------------------------------
    if (timerId === TIMERS.DESPAWN) {
        npc.getTimers().stop(TIMERS.DESPAWN);
        if (npc.getAttackTarget() == null) {
            npc.despawn();
        }
    }
}


// ==========================================
// 战斗受击与脱战事件
// ==========================================
function damaged(e) {
    var npc = e.npc;
    if (npc.getTimers().has(TIMERS.SANDSTORM) && sandstorm_pos) {
        if (getDistance(npc.getPos(), sandstorm_pos) <= CONFIG.SANDSTORM_RADIUS) {
            e.damage = e.damage * (1.0 - CONFIG.SANDSTORM_DAMAGE_REDUCE);
        }
    }
}

function meleeAttack(e) {
    if (e.target && e.target.getType() == 1) {
        applyCausticPoison(e.target, e.npc);
    }
}

function target(e) {
    var npc = e.npc;
    if (npc.getTimers().has(TIMERS.DESPAWN)) {
        npc.getTimers().stop(TIMERS.DESPAWN);
    }
}

function targetLost(e) {
    var npc = e.npc;
    clearAllSkillTimers(npc);
    
    npc.display.setVisible(0);
    npc.ai.setWalkingSpeed(CONFIG.NPC_NORMAL_WALK_SPEED);
    npc.stats.getMelee().setStrength(orig_melee);
    state = STATE.NORMAL;

    npc.getTimers().forceStart(TIMERS.DESPAWN, CONFIG.DESPAWN_DELAY_SEC * 20, true);
}

function died(e) {
    clearAllSkillTimers(e.npc);
    e.npc.display.setVisible(0);
}


// ==========================================
// 技能控制辅助函数
// ==========================================
function triggerDash(npc) {
    state = STATE.DASH;
    dash_cd = CONFIG.DASH_COOLDOWN_SEC * 2;
    dash_tick = 0;
    
    npc.getTimers().forceStart(TIMERS.DASH_TICK, 0, true);
}

function stopDashSkill(npc) {
    npc.getTimers().stop(TIMERS.DASH_TICK);
    npc.ai.setWalkingSpeed(CONFIG.NPC_NORMAL_WALK_SPEED);
    npc.display.setVisible(0); // 确保显形
    dash_vector = null;
    state = STATE.NORMAL;
}

function triggerSandstorm(npc) {
    sandstorm_pos = npc.getPos();
    sandstorm_ticks = 0;
    
    sendSubtitleNotice(npc, "沙尘暴！！", "yellow");
    npc.getTimers().forceStart(TIMERS.SANDSTORM, 0, true);
}

function triggerEpicenter(npc) {
    state = STATE.EPICENTER;
    epicenter_step = 0;

    npc.ai.setWalkingSpeed(0);
    npc.stats.getMelee().setStrength(0);
    
    if (npc.getTimers().has(TIMERS.DASH_TICK)) stopDashSkill(npc);

    sendSubtitleNotice(npc, "沙王即将释放地震波！", "dark_red");
    npc.getTimers().forceStart(TIMERS.EPICENTER, 10, true);
}

function clearAllSkillTimers(npc) {
    var timers = npc.getTimers();
    if (timers.has(TIMERS.DASH_TICK)) stopDashSkill(npc);
    if (timers.has(TIMERS.SANDSTORM)) timers.stop(TIMERS.SANDSTORM);
    if (timers.has(TIMERS.EPICENTER)) timers.stop(TIMERS.EPICENTER);
}

function sendSubtitleNotice(npc, text, color) {
    var colorStr = color || "red";
    var players = npc.getWorld().getNearbyEntities(npc.getPos(), 32, 1);
    for (var i = 0; i < players.length; i++) {
        var pName = players[i].getName();
        npc.executeCommand('title ' + pName + ' times 2 16 2');
        npc.executeCommand('title ' + pName + ' title {"text":""}');
        npc.executeCommand('title ' + pName + ' subtitle {"text":"' + text + '","color":"' + colorStr + '"}');
    }
}


// ==========================================
// 被动腐蚀毒
// ==========================================
function applyCausticPoison(player, npc) {
    player.getTempdata().put("caustic_timer", CONFIG.CAUSTIC_POISON_DURATION_SEC * 2);
    var pos = player.getPos();
    player.getWorld().spawnParticle("slime", pos.getX(), pos.getY() + 1, pos.getZ(), 0.2, 0.5, 0.2, 0.05, 15);
}

function processCausticPoison(npc) {
    var players = npc.getWorld().getNearbyEntities(npc.getPos(), 32, 1);
    for (var i = 0; i < players.length; i++) {
        var p = players[i];
        var tdata = p.getTempdata();
        
        if (tdata.has("caustic_timer")) {
            var timerVal = tdata.get("caustic_timer");
            
            if (p.getHealth() <= 0 || timerVal <= 0) {
                triggerCausticExplosion(p);
                tdata.remove("caustic_timer");
            } else {
                tdata.put("caustic_timer", timerVal - 1);
                var pos = p.getPos();
                p.getWorld().spawnParticle("slime", pos.getX(), pos.getY() + 0.2, pos.getZ(), 0.1, 0.2, 0.1, 0.02, 3);
            }
        }
    }
}

function triggerCausticExplosion(centerPlayer) {
    var world = centerPlayer.getWorld();
    var pos = centerPlayer.getPos();

    world.spawnParticle("hugeexplosion", pos.getX(), pos.getY() + 1, pos.getZ(), 0, 0, 0, 0, 1);
    world.playSoundAt(pos, "minecraft:entity.generic.explode", 1.0, 1.2);

    var nearbyPlayers = getPlayersInRadius(world, pos, CONFIG.CAUSTIC_EXPLOSION_RADIUS);
    for (var i = 0; i < nearbyPlayers.length; i++) {
        var p = nearbyPlayers[i];
        if (p.getUUID() !== centerPlayer.getUUID()) {
            p.damage(CONFIG.CAUSTIC_EXPLOSION_DAMAGE);
        }
    }
}


// ==========================================
// 数学与粒子工具库 (兼容 IPos API)
// ==========================================
function getDistance(pos1, pos2) {
    var dx = pos1.getX() - pos2.getX();
    var dy = pos1.getY() - pos2.getY();
    var dz = pos1.getZ() - pos2.getZ();
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function getPlayersInRadius(world, pos, radius) {
    var result = [];
    var entities = world.getNearbyEntities(pos, Math.ceil(radius), 1);
    for (var i = 0; i < entities.length; i++) {
        if (getDistance(entities[i].getPos(), pos) <= radius) {
            result.push(entities[i]);
        }
    }
    return result;
}

function spawnSolidRectangularWarning(world, startPos, ux, uz, dist, width) {
    var fixedY = startPos.getY() + 0.15;
    var halfW = width / 2.0;

    var rx = -uz;
    var rz = ux;

    var lStep = 0.8;
    var wStep = 0.5;

    var lCount = Math.ceil(dist / lStep);
    var wCount = Math.ceil(width / wStep);

    for (var i = 0; i <= lCount; i++) {
        var l = Math.min(i * lStep, dist);
        var baseX = startPos.getX() + ux * l;
        var baseZ = startPos.getZ() + uz * l;

        for (var j = 0; j <= wCount; j++) {
            var w = -halfW + (j * wStep);
            if (w > halfW) w = halfW;

            var px = baseX + rx * w;
            var pz = baseZ + rz * w;

            world.spawnParticle("reddust", px, fixedY, pz, 0, 0, 0, 0, 1);
        }
    }
}

function spawnSandstormParticles(world, centerPos, radius, count) {
    for (var i = 0; i < count; i++) {
        var angle = Math.random() * Math.PI * 2;
        var r = Math.random() * radius;
        var x = centerPos.getX() + r * Math.cos(angle);
        var z = centerPos.getZ() + r * Math.sin(angle);
        world.spawnParticle("crit", x, centerPos.getY() + (Math.random() * 4), z, 0.1, 0.2, 0.1, 0.05, 2);
    }
}

// 优化大招粒子：加入 end_rod 并且通过 r^2 平方按面积增加总点数，防止越往外越稀疏
function spawnSphereParticles(world, centerPos, radius) {
    var points = Math.floor(radius * radius * 12); // 平方动态补偿：保证表面粒子密度基本恒定
    var centerY = centerPos.getY() + 1.2;
    
    for (var i = 0; i < points; i++) {
        var phi = Math.acos(2 * Math.random() - 1) - (Math.PI / 2);
        var theta = Math.random() * Math.PI * 2;
        
        var x = centerPos.getX() + radius * Math.cos(phi) * Math.cos(theta);
        var y = centerY + radius * Math.sin(phi);
        var z = centerPos.getZ() + radius * Math.cos(phi) * Math.sin(theta);
        
        // 混合生成 end_rod (末影烛) 与 cloud 粒子
        if (Math.random() < 0.35) {
            world.spawnParticle("end_rod", x, y, z, 0, 0.01, 0, 0.01, 1);
        } else {
            world.spawnParticle("cloud", x, y, z, 0, 0.02, 0, 0.02, 1);
        }
    }
}

function spawnChargingParticles(world, pos) {
    world.spawnParticle("largeexplode", pos.getX(), pos.getY(), pos.getZ(), 0.5, 0.2, 0.5, 0.05, 3);
}