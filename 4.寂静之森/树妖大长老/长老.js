var tickCounter = 0;
var skillPhase = 0;
var skillDuration = 600; // 技能持续时间（tick）
var projectiles = []; // 用于存储所有追踪弹
var player;
var numProjectiles = 5; // 释放的追踪弹数量
var customDamage = 200; // 自定义伤害值
var buffDamage = 15; // 瞬间伤害BUFF的伤害值
var buffDuration = 20; // 瞬间伤害BUFF的持续时间（tick）

function tick(event) {
    tickCounter++;
    if (Math.round(Math.random() * 30) + 10 <= tickCounter && !event.npc.timers.has(223) && event.npc.getHealth() > 0 && event.npc.ai.getRetaliateType() == 0) {
        if (event.npc.getAttackTarget() != null) {
            event.npc.timers.forceStart(224, 0, true);
        }
        tickCounter = 0;
    }
}

function timer(event) {
    if (event.id == 224) {
        skillPhase++;
        if (skillPhase == 1) {
            event.npc.updateClient();
            event.npc.ai.setWalkingSpeed(0);
        }

        if (skillPhase == 10) {
            event.npc.world.playSoundAt(event.npc.getPos(), 'minecraft:block.enchantment_table.use', 1, 1);
            event.npc.updateClient();

            player = event.npc.getAttackTarget();
            if (player != null) {
                // 创建多个追踪弹
                for (var i = 0; i < numProjectiles; i++) {
                    var item = event.npc.world.createItem("minecraft:skull", 1, 0);
                    var projectile = event.npc.shootItem(player.x, player.y + 5, player.z, item, 0);
                    projectile.enableEvents();
                    projectiles.push(projectile);
                }
// 在释放追踪弹时让 NPC 发出消息
                event.npc.say("§4§l诅咒 追踪！！！");
            }
        }

        if (skillPhase <= skillDuration) {
            if (player != null) {
                updateProjectiles(event.npc, player);
            }
        }

        if (skillPhase > skillDuration) {
            skillPhase = 0;
            tickCounter = 0;
            event.npc.ai.setWalkingSpeed(3);
            event.npc.timers.stop(224);
            // 清理所有追踪弹
            for (var i = 0; i < projectiles.length; i++) {
                if (projectiles[i] != null) {
                    // 尝试移除追踪弹
                    if (projectiles[i].setDead) {
                        projectiles[i].setDead();
                    } else if (projectiles[i].lifetime) {
                        projectiles[i].lifetime = 0;
                    }
                }
            }
            projectiles = [];
        }
    }
}

function updateProjectiles(npc, target) {
    npc.getWorld().spawnParticle('magicCrit', npc.x, npc.y + 1.5, npc.z, 0, 0, 0, 0.25, 5);

    for (var i = 0; i < projectiles.length; i++) {
        if (projectiles[i] != null) {
            var dx = target.x - projectiles[i].x;
            var dy = target.y + 1 - projectiles[i].y;
            var dz = target.z - projectiles[i].z;
            var distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (distance > 0) {
                projectiles[i].setMotionX(dx / distance * 0.125);
                projectiles[i].setMotionY(dy / distance * 0.125);
                projectiles[i].setMotionZ(dz / distance * 0.125);
            }

            npc.getWorld().spawnParticle('smoke', projectiles[i].x, projectiles[i].y, projectiles[i].z, 0.2, 0, 0.2, 0.001, 10);
            npc.getWorld().spawnParticle('endRod', projectiles[i].x, projectiles[i].y, projectiles[i].z, 0, 0, 0, 0.001, 1);

            // 检测是否击中目标
            if (distance < 1) {
                applyCustomDamage(target, customDamage);
                applyBuffDamage(target, buffDamage, buffDuration); // 施加瞬间伤害BUFF
                // 尝试移除追踪弹
                if (projectiles[i].setDead) {
                    projectiles[i].setDead();
                } else if (projectiles[i].lifetime) {
                    projectiles[i].lifetime = 0;
                }
                projectiles[i] = null;
            }
        }
    }
}

function applyCustomDamage(target, damage) {
    if (target != null && target.applyDamage) {
        target.applyDamage(damage);
    }
}

function applyBuffDamage(target, damage, duration) {
    if (target != null) {
        // 直接添加药水效果
        target.addPotionEffect(7, duration / 20, damage - 1, true); // 7 是伤害药水效果的 ID
    }
}