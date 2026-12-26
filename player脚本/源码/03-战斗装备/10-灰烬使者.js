// =================================================================
// --- 配置区域：在此修改数值以精准调试技能手感 ---
// =================================================================
var CONFIG = {
    // 冷却与伤害
    MAX_COOLDOWN: 10,      // 技能冷却时间 (单位:0.5秒)
    DAMAGE_AMOUNT: 3500,       // 技能造成的伤害值

    // 减速控制效果 (PotionEffect ID: 2 - Slowness)
    SLOWNESS_LEVEL: 1,      // 减速等级 (0=I, 1=II, 2=III...)
    SLOWNESS_DURATION: 10,  // 减速时长 (刻，20刻=1秒)

    // 扇形判定与地面效果
    RADIUS: 4,              // 攻击半径 (格)
    FAN_ANGLE_RANGE: Math.PI *2 / 3, // 扇形角度 (Math.PI/3 = 60度)
    PARTICLE_COUNT: 40,     // 地面熔岩粒子数量

    // 螺旋升空特效
    SPIRAL_DURATION: 40,    // 螺旋总动画步数 (建议 40)
    RADIUS_MULT: 1.2,       // 螺旋半径倍率 (0.5 * 1.2 = 0.6 格)
    ANGLE_SPEED: 0.3,       // 旋转角速度 (越大旋转越快)
    RISE_SPEED: 0.075       // 垂直上升速度系数
};
// =================================================================

var cooldown = 0;
var entitySpiralData = {};

function tick(e) {
    var player = e.player;
    var heldItem = player.getMainhandItem();
    if (heldItem != null && !heldItem.isEmpty() && heldItem.getDisplayName().contains("§E§L◇§6灰烬使者§e§l◇")) {
        if (cooldown < CONFIG.MAX_COOLDOWN) cooldown++;
        var bar = accumulatebar(cooldown, CONFIG.MAX_COOLDOWN);
        showText('"' + bar + '"', player, e, 2);
    } else {
        cooldown = 0;
    }
}

function interact(e) {
    var player = e.player;
    var heldItem = player.getMainhandItem();
    if (cooldown < CONFIG.MAX_COOLDOWN || heldItem == null || heldItem.isEmpty() || !heldItem.getDisplayName().contains("§E§L◇§6灰烬使者§e§l◇")) return;

    // 1. 扇形地面 Lava 特效
    var playerYaw = (player.getRotation() + 90) * (Math.PI / 180);
    for (var i = 0; i < CONFIG.PARTICLE_COUNT; i++) {
        var randomAngle = playerYaw + (Math.random() - 0.5) * CONFIG.FAN_ANGLE_RANGE;
        var dist = Math.sqrt(Math.random()) * CONFIG.RADIUS;
        var px = player.getX() + Math.cos(randomAngle) * dist;
        var pz = player.getZ() + Math.sin(randomAngle) * dist;
        player.world.spawnParticle("lava", px, player.getY() + 0.1, pz, 0, 0.1, 0, 0.05, 1);
    }
    player.playSound("minecraft:entity.evocation_illager.prepare_summon",1,1)
    // 2. 扇形范围内的伤害与控制判断
    var entities = player.world.getNearbyEntities(player.getPos(), CONFIG.RADIUS, 0);
    for (var i = 0; i < entities.length; i++) {
        var target = entities[i];
        if (target.getUUID() == player.getUUID()) continue;
        var Eb=Java.type("net.minecraft.entity.item.EntityItem");
        if (target.getMCEntity() instanceof Eb){
            continue;
        }
        if(target.getType==4){
            continue;
        }
        var dx = target.getX() - player.getX();
        var dz = target.getZ() - player.getZ();
        var targetAngle = Math.atan2(dz, dx);

        var diff = Math.abs(targetAngle - playerYaw);
        if (diff > Math.PI) diff = 2 * Math.PI - diff;

        if (diff <= CONFIG.FAN_ANGLE_RANGE / 2) {
            try{
                // 触发伤害与减速
                damage(target, player, CONFIG.DAMAGE_AMOUNT);
                target.addPotionEffect(2, CONFIG.SLOWNESS_DURATION, CONFIG.SLOWNESS_LEVEL, false);

                // 启动螺旋特效
                // 负数区间留给螺旋，避开固定的玩家计时器。
                var timerId = target.getUUID().hashCode() | 0x80000000;
                player.timers.forceStart(timerId, 0, true);
                entitySpiralData[timerId] = { entity: target, timer: CONFIG.SPIRAL_DURATION, angle: 0 };

            }catch(err){
                print(err)
                print(target.getType())
            }
        }
    }
    cooldown = 0;
}

function timer(e) {
    var data = entitySpiralData[e.id];
    if (data && data.timer > 0) {
        data.angle += CONFIG.ANGLE_SPEED;
        var entity = data.entity;
        // 计算旋转位置
        var x = entity.getX() + Math.cos(data.angle) * (0.5 * CONFIG.RADIUS_MULT);
        var z = entity.getZ() + Math.sin(data.angle) * (0.5 * CONFIG.RADIUS_MULT);
        var y = entity.getY() + (CONFIG.SPIRAL_DURATION - data.timer) * CONFIG.RISE_SPEED;

        entity.world.spawnParticle("flame", x, y, z, 0, 0, 0, 0, 1);
        data.timer--;
    }
    if (data && data.timer <= 0) {
        e.player.timers.stop(e.id);
        delete entitySpiralData[e.id];
    }
}

// --- 工具函数 ---
function damage(target, source, amount) {
    var NpcDamageSource = Java.type("noppes.npcs.NpcDamageSource");
    target.getMCEntity().func_70097_a(new NpcDamageSource("mob", source.getMCEntity()), amount);
}

function showText(text, player, event, position){
     var posCmd = ["title", "subtitle", "actionbar"][position] || "actionbar";
     event.API.executeCommand(player.world, 'title ' + player.getName() + ' ' + posCmd + ' {"text":'+text+',"color":"red"}');
}

function accumulatebar(now, total){
    var progress = Math.floor((now / total) * 20);
    var bar = "§7[";
    for(var i = 0; i < 20; i++){ bar += (i < progress ? "§a|" : "§7|"); }
    return bar + "§7]§a";
}
