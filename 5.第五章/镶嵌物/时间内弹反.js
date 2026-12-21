const PARRY_DURATION = 5000;   // 弹反窗口 5 秒

function interact(e) {
    e.player.tempdata.put('parry_start', Date.now());
    e.player.tempdata.put('parry_raw', 0);   // 原始累积伤害（不衰减）
    e.player.sendMessage('§a赵怀真开大');
}

function damaged(e) {
    var start = e.player.tempdata.get('parry_start');
    if (!start) return;
    var elapsed = Date.now() - start;
    if (elapsed >= PARRY_DURATION) return;   // 超时后不再累积

    var raw = e.player.tempdata.get('parry_raw') || 0;
    raw += e.damage;
    e.player.tempdata.put('parry_raw', raw);
    e.player.sendMessage('§c累积受伤 §6' + Math.round(raw) + ' §c点');
}

function attack(e) {
    var start = e.player.tempdata.get('parry_start');
    if (!start) return;

    var elapsed = Date.now() - start;
    if (elapsed >= PARRY_DURATION) {
        // 超时，清除状态，不回血
        e.player.tempdata.remove('parry_start');
        e.player.tempdata.remove('parry_raw');
        return;
    }

    var raw = e.player.tempdata.get('parry_raw') || 0;
    if (raw <= 0) return;

    // 一次线性衰减：因子 = 剩余时间 / 总时长
    var factor = (PARRY_DURATION - elapsed) / PARRY_DURATION;  // 0~1
    var finalValue = raw * factor;

    var heal = finalValue * 0.8;
    var newHealth = Math.min(e.player.maxHealth, e.player.getHealth() + heal);
    e.player.setHealth(newHealth);
    e.player.sendMessage('§a弹反成功，回复了 §6' + Math.round(heal) + ' §a点生命');

    // 清除状态
    e.player.tempdata.remove('parry_start');
    e.player.tempdata.remove('parry_raw');
}