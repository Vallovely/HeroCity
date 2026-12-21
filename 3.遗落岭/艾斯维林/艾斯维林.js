// 技能尝试触发的时间间隔，单位为秒
var AbilityAttemptTime = 15; 
// 锁定目标的持续时间，单位为秒
var TargetTime = 3.5; 
// 吐息造成的伤害值
var Damage = 7;

// 初始化函数，在脚本启动时调用
function init(t) {
    // 启动一个循环计时器，ID 为 1，每隔 AbilityAttemptTime * 20 游戏刻（因为 1 秒 = 20 游戏刻）触发一次
    t.npc.timers.forceStart(1, AbilityAttemptTime * 20, true);
}

// 计时器触发时调用的函数
function timer(t) {
    if (t.id == 1) {
        // 检查 NPC 是否正在攻击且存活
        if (t.npc.isAttacking() && t.npc.isAlive()) {
            // 调用 Laser 函数触发锁定与吐息技能
            Laser(t.npc);
        }
    }
}

// 锁定与吐息技能的核心函数
function Laser(npc) {
    var Thread = Java.type("java.lang.Thread");
    var HankThread = Java.extend(Thread, {
        run: function () {
            // 获取 NPC 的攻击目标
            var targ = npc.getAttackTarget();
            // 如果没有攻击目标，则退出函数
            if (targ == null) return;
            // 进行锁定目标的操作，持续 TargetTime * 10 次，每次间隔 100 毫秒
            for (var i = 0; i < TargetTime * 10; ++i) {
                // 在 NPC 和目标之间生成 "crit" 粒子效果，模拟锁定效果
                ParticleLine(npc, npc.x, npc.y, npc.z, targ.x, targ.y, targ.z, 3, 0, "crit", 1);
                // 线程暂停 100 毫秒
                Thread.sleep(100);
            }
            // 计算目标位置的偏移向量，用于吐息的目标位置微调
            var d = FrontVectors(npc, GetPlayerRotation(npc, targ), GetPlayerPitch(npc, targ), 5, 0);
            // 播放射击音效，模拟吐息开始
            npc.world.playSoundAt(npc.getPos(), "minecraft:entity.blaze.shoot", 5, 1);
            // 生成火焰粒子并造成伤害
            // 在 NPC 和微调后的目标位置之间生成 "flame" 粒子效果，同时造成 Damage 点伤害
            ParticleLine(npc, npc.x, npc.y, npc.z, targ.x , targ.y , targ.z , 3, 0, "flame", 30, 0.3, 0.3, 0.3, 0, Damage, 1, "", -1);
            // 生成额外的烟雾粒子，增强视觉效果
            // 在 NPC 和微调后的目标位置之间生成 "smoke" 粒子效果，不造成伤害
            ParticleLine(npc, npc.x, npc.y, npc.z, targ.x , targ.y , targ.z , 3, 0, "smoke", 30, 0.5, 0.5, 0.5, 0, Damage, 1, "", -1);
        }
    });
    var H = new HankThread();
    H.start();
}
/*
// 计算 NPC 到目标的俯仰角
function GetPlayerPitch(npc, player) {
    var distance = Math.sqrt(Math.pow((npc.x - player.x), 2) + Math.pow((npc.z - player.z), 2));
    var dy = player.y - npc.y;
    var pitch = Math.atan(dy / distance) * 180 / Math.PI;
    return pitch;
}

// 计算 NPC 到目标的旋转角度
function GetPlayerRotation(npc, player) {
    var dx = npc.getX() - player.getX();
    var dz = player.getZ() - npc.getZ();
    if (dz >= 0) {
        var angle = (Math.atan(dx / dz) * 180 / Math.PI);
        if (angle < 0) {
            angle = 360 + angle;
        }
    }
    if (dz < 0) {
        dz = -dz;
        var angle = 180 - (Math.atan(dx / dz) * 180 / Math.PI);
    }
    return angle;
}

// 计算向量的函数，用于确定方向和距离
function FrontVectors(entity, dr, dp, distance, mode) {
    if (!mode) mode = 0;
    if (mode == 1) {
        var angle = dr + entity.getRotation();
        var pitch = (-entity.getPitch() + dp) * Math.PI / 180;
    }
    if (mode == 0) {
        var angle = dr;
        var pitch = (dp) * Math.PI / 180;
    }
    var dx = -Math.sin(angle * Math.PI / 180) * (distance * Math.cos(pitch));
    var dy = Math.sin(pitch) * distance;
    var dz = Math.cos(angle * Math.PI / 180) * (distance * Math.cos(pitch));
    return [dx, dy, dz];
}

// 计算两点之间的真实距离
function TrueDistanceCoord(x1, y1, z1, x2, y2, z2) {
    var dx = x1 - x2;
    var dy = y1 - y2;
    var dz = z1 - z2;
    var R = Math.pow((dx * dx + dy * dy + dz * dz), 0.5);
    return R;
}*/
// 在两点之间生成粒子线，并处理伤害和音效等效果
function ParticleLine(entity, x1, y1, z1, x2, y2, z2, Resolution, Speed, Particle, Count, dx, dy, dz, dv, Dmg, Range, Sound, ID) {
    var Thread = Java.type("java.lang.Thread");
    var MyThread = Java.extend(Thread, {
        run: function () {
            // 处理参数默认值
            if (!dx) { dx = 0; }
            if (!dy) { dy = 0; }
            if (!dz) { dz = 0; }
            if (!dv) { dv = 0; }
            if (!Sound) { Sound = ""; }
            if (!ID) { ID = 0; }
            if (!Dmg) { Dmg = 0; }
            if (!Range) { Range = 0; }
            var Blockable = false;
            if (Range < 0) {
                Blockable = true;
                Range = Range * -1;
            }
            // 计算需要生成的粒子总数
            var ParticleTotal = Math.round(TrueDistanceCoord(x1, y1, z1, x2, y2, z2) * Resolution);
            for (var i = 0; i < ParticleTotal; i++) {
                // 计算当前粒子的位置
                var x = (x1 + (x2 - x1) * (i / ParticleTotal)).toFixed(4);
                var y = (y1 + 1 + (y2 - y1) * (i / ParticleTotal)).toFixed(4);
                var z = (z1 + (z2 - z1) * (i / ParticleTotal)).toFixed(4);
                // 在当前位置生成指定类型的粒子
                entity.world.spawnParticle(Particle, x, y, z, dx, dy, dz, dv, Count);
                var CurrentPos = entity.world.getBlock(x, y, z).getPos();
                // 如果 ID 小于等于 0 且当前位置不是空气方块，则停止生成粒子
                if (ID <= 0 && !entity.world.getBlock(x, y, z).isAir()) return;
                // 播放指定的音效
                entity.world.playSoundAt(CurrentPos, Sound, 1, 1);
                // 如果有伤害值或者 ID 不为 0，则处理伤害逻辑
                if (Dmg != 0 || ID != 0) {
                    // 获取当前位置周围的实体
                    var targs = entity.world.getNearbyEntities(CurrentPos, Math.ceil(Range), 5);
                    for (var t = 0; t < targs.length; ++t) {
                        if (targs[t] != entity) {
                            // 如果实体与当前位置的距离超过范围，则跳过
                            if (TrueDistanceCoord(x, y, z, targs[t].getX(), targs[t].getY() + 1, targs[t].getZ()) > Range) continue;
                            // 如果 ID 满足条件，添加药水效果
                            if (parseInt(Math.abs(ID)) == 1) {
                                targs[t].addPotionEffect(Math.round((Math.abs(ID.toFixed(2)) - 1) * 100), Math.abs(Math.round((ID - ID.toFixed(2)) * 10000)), Math.abs(Math.round((ID - ID.toFixed(4)) * 1000000)), false);
                            }
                            // 对实体造成 Damage 点伤害
                            targs[t].damage(Dmg);
                        }
                    }
                }
                // 线程暂停 Speed 毫秒
                Thread.sleep(Speed);
            }
        }
    });
    var th = new MyThread();
    th.start();
}


//end
