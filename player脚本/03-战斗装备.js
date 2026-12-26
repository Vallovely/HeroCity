// 自动生成，请修改 源码/03-战斗装备 后运行 node build.cjs。

// ===== 02-武器被动与灵魂聊天.js =====
var part_02_武器被动与灵魂聊天 = (function () {
//sheet2 //装备技能页
//狂战斧：每3次普攻+1层印记，每层+1级力量(3s)，上限10层，印记存5s
//右键释放，CD=层数*18s
//畸骨长剑：20%双倍，10%+80%伤害半倍
//== 灵魂剥夺中转：捕获聊天写入tempdata ==
function damagedEntity(e){var p=e.player;var item=p.mainhandItem;var t=p.tempdata;var time=new Date().getTime();var m=t.get("狂战计数");if(m==null)m=0;if(item!=null&&item.displayName=="§e§l◇§5生命逆流§e§l◇"){t.put("狂战战意",time+5000);m++;if(m>=3){var mark=t.get("狂战印记");if(mark==null)mark=0;if(mark<10){mark++;t.put("狂战印记",mark);p.addPotionEffect(5,60,mark-1,true)}m=0}t.put("狂战计数",m)}if(item!=null&&item.displayName.indexOf("畸骨长剑")!==-1){var r=Math.random();if(r<=0.2)e.damage*=2;else if(r>=0.9)e.damage*=0.5}}
function tick(e){var p=e.player;var t=p.tempdata;var time=new Date().getTime();var mark=t.get("狂战印记");var warTime=t.get("狂战战意");if(mark==null)mark=0;if(mark>=1&&warTime!=null&&warTime<=time){t.put("狂战印记",0);t.put("狂战计数",0);t.remove("狂战战意");p.message("§4§l你的怒火逐渐平息...")}}
function chat(e){var msg=e.message;if(msg==null||msg.length==0)return;if(msg.charAt(0)=="/"||msg.charAt(0)==".")return;e.player.tempdata.put("soulLastChat",msg)}

return { damagedEntity: damagedEntity, tick: tick, chat: chat };
})();

// ===== 03-饕餮套装.js =====
var part_03_饕餮套装 = (function () {
//sheet3
//套装专用页

//饕餮系列

function tick(e){
    if(e.player.getHunger()<=15){
        effect(e.player ,[{Potion:5,Effect:4,Tick:3}] ,null ,["§E§L◇§5饕餮颅冠§e§l◇","§E§L◇§5饕餮皮甲§e§l◇","§E§L◇§5饕餮皮裤§e§l◇","§E§L◇§5饕餮皮靴§e§l◇"], null, null, 2)
        effect(e.player ,[{Potion:5,Effect:9,Tick:3}] ,null ,["§E§L◇§5饕餮颅冠§e§l◇","§E§L◇§5饕餮皮甲§e§l◇","§E§L◇§5饕餮皮裤§e§l◇","§E§L◇§5饕餮皮靴§e§l◇"], null, null, 4)
    }
    effect(e.player ,[{Potion:15,Effect:1,Tick:3}] ,null ,["§e§l◇§5伊尔的眼罩§e§l◇§f",null,null,null], null, null, 1)
    //effect(e.player ,[{Potion:1,Effect:1,Tick:3}] ,null ,["§e§l◇§5伊尔的眼罩§e§l◇§f",null,null,null], null, null, 1)
    //effect(e.player ,[{Potion:1,Effect:1,Tick:3}] ,null ,["§E§L◇§5神经接入式合金颅骨§e§l◇","§E§L◇§5合金肋笼铠甲§e§l◇","§E§L◇§5自适应合金胫甲§e§l◇","§E§L◇§5全包围式合金胫靴§e§l◇"], null, null, 2)
    effect(e.player ,[{Potion:1,Effect:2,Tick:3}] ,null ,["§E§L◇§5神经接入式合金颅骨§e§l◇","§E§L◇§5合金肋笼铠甲§e§l◇","§E§L◇§5自适应合金胫甲§e§l◇","§E§L◇§5全包围式合金胫靴§e§l◇"], null, null, 4)
}

/*
外部写入判断条件

effect 数组 需要格式[{Potion:5,Effect:6,Tick:1}] 默认无粒子
potion - 药水id
effect - 效果等级
tick - 持续时间/s
message - 播报(选填 不要就填null)

armor 数组 [ 头盔 胸甲 护腿 靴子 ] 如无请填""
main - 主手
off - 副手

item - 需要的套装件数
*/
function effect(entity,effect,message,armor,main,off,item){
var m = 0

for(var i = 0;i < armor.length;i++){
if( armor[i]!=null&&entity.getArmor(3-i).displayName.contains(armor[i]) )
    m++
}

if(main != null){
if( entity.mainhandItem.displayName.contains(main))
    m++
}

if(off != null){
if( entity.offhandItem.displayName.contains(off) )
    m++
}

    if( m >= item){
     for(var i in effect){
     entity.addPotionEffect(effect[i].Potion, effect[i].Tick,  effect[i].Effect-1, true)
     }
     if(message != null) entity.message(message)
    }

}

return { tick: tick };
})();

// ===== 07-契约法杖.js =====
var part_07_契约法杖 = (function () {
//sheet7
//契约法杖和强化契约法杖
var names10="契约法杖"
function interact(e){
    var player=e.player
    if(player.isSneaking()&&player.getMainhandItem().getDisplayName().contains(names10)){
        var temp=player.getTempdata().get(names10)
        if(temp==null||new Date().getTime()-temp>120000){
            player.timers.forceStart(11,0,true)
        }else{
            player.message("§c契约法杖冷却中，还剩余§6"+Math.ceil((120000-(new Date().getTime()-temp))/1000)+"§c秒")
        }
    }
}
function timer(e){
    if(e.id==11){
        var player=e.player
        var coordinate=player.getMCEntity().func_70676_i(1);
        var f = coordinate.field_72450_a;
        var f1 = coordinate.field_72448_b;
        var f2 = coordinate.field_72449_c;
        var targetX = player.x + f * 7;
        var targetY = player.y + f1 * 7
        var targetZ = player.z + f2 * 7;
        e.API.executeCommand(player.world,'title ' + player.getName() + ' times 0 20 20');
        if(player.isSneaking()&&player.getMainhandItem().getDisplayName().contains(names10)){
            if(player.getTempdata().get(names10+"蓄力")==null){
                player.getTempdata().put(names10+"蓄力",1)
            }else{
                e.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
                e.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+accumulatebar(player.getTempdata().get(names10+"蓄力"),40)+',"color":"red"}');
                player.getTempdata().put(names10+"蓄力",player.getTempdata().get(names10+"蓄力")+1)
                particleLine(player.world, player.x, player.y+1.2, player.z, targetX, targetY+1.5, targetZ, 4, 'crit', 0, 0, 0, 0, 3, true, false, null);
                if(player.getTempdata().get(names10+"蓄力")>=40){
                    var Strname;
                    if(player.getMainhandItem().getDisplayName().contains("强化契约法杖")){
                        Strname = "强化无头兵";
                    }else{
                        Strname = "契约无头兵";
                    }
                    particleLine(player.world, player.x, player.y+1.2, player.z, targetX, targetY+1.5, targetZ, 4, 'happyVillager', 0, 0, 0, 0, 3, true, true, Strname);
                    e.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
                    e.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+accumulatebar(player.getTempdata().get(names10+"蓄力"),40)+',"color":"red"}');
                    player.getTempdata().remove(names10+"蓄力")

                    player.getTempdata().put(names10,new Date().getTime())
                    player.timers.stop(11)
                }
            }
        }else{
            player.getTempdata().remove(names10+"蓄力")
            player.timers.stop(11)
        }
    }
}
function accumulatebar(now,total){
    var percent = now / total;
    var progress = Math.floor(percent * 20);
    var bar = "§7[";
    for(var i = 0; i < 20; i++){
        if (i < progress) {
            bar += "§a|";
        } else {
            bar += "§7|";
        }
    }
    bar += "§7]";
    return '"' + bar + '"';
}
function particleLine(world, x1, y1, z1, x2, y2, z2, resolution, particle, dx, dy, dz, dv, count, isBlocked, ifSpawn,strname){
    var Dx = x1-x2;
    var Dy = y1-y2;
    var Dz = z1-z2;
    var d = Math.pow(Dx*Dx+Dy*Dy+Dz*Dz,0.5);
    var total = Math.round(d*resolution);
    for(var i=0;i<total;i++){
        var progress = i/total;
        var x = x1+(x2-x1)*progress;
        var y = y1+(y2-y1)*progress;
        var z = z1+(z2-z1)*progress;
        if(isBlocked){
            var block = world.getBlock(Math.floor(x),Math.floor(y),Math.floor(z));
            if(!block.isAir()){
                if(ifSpawn){
                    world.spawnClone(x-(x2-x1)/total, y-(y2-y1)/total,z-(z2-z1)/total,4,strname)
                }
                break;
            }
        }
        if(i==total-1&&ifSpawn){
            world.spawnClone(x, y, z,4,strname)
        }
        world.spawnParticle(particle, x, y, z, dx, dy, dz, dv, count);
    }
}

return { interact: interact, timer: timer };
})();

// ===== 08-猩红骨爵.js =====
var part_08_猩红骨爵 = (function () {
//sheet8
//猩红骨爵副手
var heal=8 //回血数
var cd=30 //冷却（秒）
var level=2 //力量等级（已修正）
function kill(e){
    var items=e.player.getInventory().getItems()
    for(var i in items){
        if(items[i].getDisplayName().contains('§e§l◇§b猩红骨爵§e§l◇§f')){
            items[i].setCustomName('§e§l◇§4猩红骨爵§e§l◇§f')
        }
    }
}
function interact(e){
    var player=e.player
    if(player.getMainhandItem().getDisplayName().contains('§e§l◇§4猩红骨爵§e§l◇§f')){
        var temp=player.getTempdata().get("猩红骨爵")
        if(temp==null||new Date().getTime()-temp>cd*1000){
            player.setHealth(Math.min(player.getHealth()+heal,player.getMaxHealth()-0.01))
            player.addPotionEffect(5,10,level-1,true)//力量
            player.getTempdata().put("猩红骨爵",new Date().getTime())
            player.getMainhandItem().setCustomName('§e§l◇§b猩红骨爵§e§l◇§f')
        }else{
            player.message("§c猩红骨爵冷却中，还剩余§6"+Math.ceil((cd*1000-(new Date().getTime()-temp))/1000)+"§c秒")
        }
    }
}

return { kill: kill, interact: interact };
})();

// ===== 09-枭首砍刀.js =====
var part_09_枭首砍刀 = (function () {
function damagedEntity(e) {
    var p = e.player;

    // 获取玩家主手物品
    var item = p.mainhandItem;

    // 检查是否是枭首砍刀
    if (item && item.getDisplayName() == "§E§L◇§5枭首砍刀§e§l◇") {
        // 获取玩家生命值百分比
        var currentHealth = p.getHealth();
        var maxHealth = p.getMaxHealth();
        var healthPercentage = currentHealth / maxHealth;

        // 限制生命值百分比在 0 到 1 之间
        if (healthPercentage < 0) healthPercentage = 0;
        if (healthPercentage > 1) healthPercentage = 1;

        // 计算损失的生命值百分比 (0 代表满血，1 代表完全没血)
        var lostPercentage = 1.0 - healthPercentage;

        // 损失多少百分比就加多少百分比伤害，最大限制到 80% (即 0.8)
        var bonus = lostPercentage*1.6;
        if (bonus > 0.80) {
            bonus = 0.80
        }

        // 最终伤害倍率 = 1 + 奖励加成 (最高为 1.80 倍)
        var bonusMultiplier = 1.0 + bonus;

        // 应用伤害加成
        e.damage = e.damage * bonusMultiplier;
    }
}

return { damagedEntity: damagedEntity };
})();

// ===== 10-灰烬使者.js =====
var part_10_灰烬使者 = (function () {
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

return { tick: tick, interact: interact, timer: timer };
})();

// ===== 11-拉弥亚的摇篮.js =====
var part_11_拉弥亚的摇篮 = (function () {
// =========================================================
// CNPC 1.12.2 - 拉弥亚的摇篮 (多目标数组 + 独立状态追踪版)
// =========================================================

var TIMER_ID = 1001;

function interact(event) {
    var player = event.player;
    var world = player.getWorld();

    // 1. 副手物品判定
    var offhand = player.getOffhandItem();
    if (offhand == null || offhand.isEmpty()) return;
    if (offhand.getDisplayName().indexOf("拉弥亚的摇篮") === -1) return;

    // 2. CD 判定 (120 Ticks = 6秒)
    var currentTime = world.getTotalTime();
    var lastUsed = player.getTempdata().get("lamia_cradle_cd") || 0;
    if (currentTime - lastUsed < 120) return;
    player.getTempdata().put("lamia_cradle_cd", currentTime);

    // 3. 原生 MCP 视线单位向量提取 (xyz 分量)
    var coordinate = player.getMCEntity().func_70676_i(1);
    var f  = coordinate.field_72450_a;
    var f1 = coordinate.field_72448_b;
    var f2 = coordinate.field_72449_c;

    // 4. 生成掉落物并赋予冲力
    var itemstack=offhand.copy()
    itemstack.getNbt().setDouble("cradle_uid", world.getTotalTime() + Math.random());
    var itemEntity = player.dropItem(itemstack);
    itemEntity.setMotionX(f * 0.7);
    itemEntity.setMotionY(f1 * 0.4 + 0.25);
    itemEntity.setMotionZ(f2 * 0.7);

    itemEntity.setPickupDelay(300000); // 长延迟防止拾取

    // 5. 获取或初始化追踪数组
    var temp = player.getTempdata();
    var trackerList = temp.get("lamia_trackers");
    if (trackerList == null) {
        trackerList = [];
    }

    // 将当前生成的物品包装为独立追踪对象 push 进去
    trackerList.push({
        entity: itemEntity,
        isLanded: false,
        landedTicks: 0,
        lastPos: null
    });

    temp.put("lamia_trackers", trackerList);

    // 确保 Timer 在运行
    player.getTimers().forceStart(TIMER_ID, 0, true);
}

function timer(event) {
    if (event.id !== TIMER_ID) return;

    var player = event.player;
    var temp = player.getTempdata();
    var trackerList = temp.get("lamia_trackers");

    // 列表为空时自动关闭 Timer 释放资源
    if (trackerList == null || trackerList.length === 0) {
        player.getTimers().stop(TIMER_ID);
        temp.remove("lamia_trackers");
        return;
    }

    var world = player.getWorld();

    // 倒序循环遍历，确保在执行 splice 移除元素时不会跳过元素
    for (var i = trackerList.length - 1; i >= 0; i--) {
        var tracker = trackerList[i];
        var item = tracker.entity;

        // 实体无效/已被清理时安全移除
        if (item == null || !item.isAlive()) {
            trackerList.splice(i, 1);
            continue;
        }

        var ipos = item.getPos();

        // -----------------------------------------------------
        // 阶段 A：每个实体独立的落地检测
        // -----------------------------------------------------
        if (!tracker.isLanded) {
            if (tracker.lastPos != null) {
                var dx = Math.abs(ipos.getX() - tracker.lastPos.getX());
                var dy = Math.abs(ipos.getY() - tracker.lastPos.getY());
                var dz = Math.abs(ipos.getZ() - tracker.lastPos.getZ());

                if (dx < 0.005 && dy < 0.005 && dz < 0.005) {
                    tracker.isLanded = true;
                }
            }
            tracker.lastPos = ipos;
            continue; // 未落地前不触发后续逻辑
        }

        // -----------------------------------------------------
        // 阶段 B：落地后的独立计数与 AOE 逻辑
        // -----------------------------------------------------
        tracker.landedTicks++;

        // 落地后首帧及每 20 Ticks 触发一次 4格范围 AOE 伤害与效果
        if ((tracker.landedTicks -1) % 20 == 0) {
            var nearby = world.getNearbyEntities(ipos, 4, 0);

            for (var j = 0; j < nearby.length; j++) {
                var target = nearby[j];

                // 排除玩家自己以及掉落物实体本身
                if ( target.getName() === player.getName()) {
                    continue;
                }
                if (target == item) {
                    continue;
                }

                // 伤害 50 点 + 迟缓 IV 1秒
                try {
                    target.addPotionEffect(2, 1, 3, true);
                    target.damage(50);
                } catch (err) {}
            }

            // 粒子播放
            try {
                world.spawnParticle("witchMagic", ipos.getX(), ipos.getY() + 0.1, ipos.getZ(), 0.4, 0.1, 0.4, 0.01, 12);
            } catch (err) {}
        }

        // 落地计数达到 279 彻底销毁并从数组中移除
        if (tracker.landedTicks >= 279) {
            try {
                item.despawn();
            } catch (err) {}
            trackerList.splice(i, 1);
        }
    }

    // 如果处理完后列表空了，停止定时器并清理数据
    if (trackerList.length === 0) {
        player.getTimers().stop(TIMER_ID);
        temp.remove("lamia_trackers");
    }
}

return { interact: interact, timer: timer };
})();

// ===== 玩家事件入口 =====
function damagedEntity(e) {
    part_02_武器被动与灵魂聊天.damagedEntity.call(this, e);
    part_09_枭首砍刀.damagedEntity.call(this, e);
}
function tick(e) {
    part_02_武器被动与灵魂聊天.tick.call(this, e);
    part_03_饕餮套装.tick.call(this, e);
    part_10_灰烬使者.tick.call(this, e);
}
function chat(e) {
    part_02_武器被动与灵魂聊天.chat.call(this, e);
}
function interact(e) {
    part_07_契约法杖.interact.call(this, e);
    part_08_猩红骨爵.interact.call(this, e);
    part_10_灰烬使者.interact.call(this, e);
    part_11_拉弥亚的摇篮.interact.call(this, e);
}
function timer(e) {
    part_07_契约法杖.timer.call(this, e);
    part_10_灰烬使者.timer.call(this, e);
    part_11_拉弥亚的摇篮.timer.call(this, e);
}
function kill(e) {
    part_08_猩红骨爵.kill.call(this, e);
}
