// 自动生成，请修改 源码/02-交互道具 后运行 node build.cjs。

// ===== 04-钥匙骨粉香蕉.js =====
var part_04_钥匙骨粉香蕉 = (function () {
// ========== 配置项 ==========
var KEY_PART = "§b监牢钥匙的一部分";
var GUFEN = "§e§l◇§b无限增殖的骨粉§e§l◇§f";
var BANANA = "§e§l◇§b无限香蕉§e§l◇§f";

// 香蕉配置
var hunger = 6;
var satiety = 6;
var cd = 10;
var eatTimerId = 1002; // 玩家计时器，逐帧检查毫秒截止时间
var eatDuration = 1200;
var eatSoundInterval = 200;

// ========== 反射工具 ==========
function findFieldByName(clazz, names) {
    while (clazz != null && clazz != java.lang.Object.class) {
        for (var i = 0; i < names.length; i++) {
            try {
                var f = clazz.getDeclaredField(names[i]);
                f.setAccessible(true);
                return f;
            } catch (e) {}
        }
        clazz = clazz.getSuperclass();
    }
    return null;
}

function findFieldsByType(clazz, typeName) {
    var result = [];
    while (clazz != null && clazz != java.lang.Object.class) {
        var fields = clazz.getDeclaredFields();
        for (var i = 0; i < fields.length; i++) {
            try {
                if (fields[i].getType().getName() == typeName) {
                    fields[i].setAccessible(true);
                    result.push(fields[i]);
                }
            } catch (e) {}
        }
        clazz = clazz.getSuperclass();
    }
    return result;
}

function getFoodStats(mcPlayer) {
    var f = findFieldByName(mcPlayer.getClass(),
        ['foodStats', 'field_71099_bE', 'field_71088_bE']);
    if (f != null) return f.get(mcPlayer);
    var fsFields = findFieldsByType(mcPlayer.getClass(), 'net.minecraft.util.FoodStats');
    if (fsFields.length > 0) return fsFields[0].get(mcPlayer);
    return null;
}

function locateFoodFields(foodStats) {
    var result = { foodLevel: null, saturation: null };
    result.foodLevel = findFieldByName(foodStats.getClass(),
        ['foodLevel', 'field_75112_b', 'field_75115_b']);
    result.saturation = findFieldByName(foodStats.getClass(),
        ['foodSaturationLevel', 'field_75125_b', 'field_75114_b']);
    if (result.foodLevel != null && result.saturation != null) return result;
    var intFields = findFieldsByType(foodStats.getClass(), 'int');
    var floatFields = findFieldsByType(foodStats.getClass(), 'float');
    if (result.foodLevel == null) {
        for (var i = 0; i < intFields.length; i++) {
            try {
                var v = intFields[i].getInt(foodStats);
                if (v >= 0 && v <= 20) { result.foodLevel = intFields[i]; break; }
            } catch (e) {}
        }
    }
    if (result.foodLevel != null && result.saturation == null) {
        var curFood = result.foodLevel.getInt(foodStats);
        for (var j = 0; j < floatFields.length; j++) {
            try {
                var fv = floatFields[j].getFloat(foodStats);
                if (fv >= 0 && fv <= curFood + 0.01) {
                    result.saturation = floatFields[j];
                    break;
                }
            } catch (e2) {}
        }
    }
    return result;
}

function spawnEatParticles(mcPlayer) {
    try {
        var world = mcPlayer.worldObj;
        var particleClass = java.lang.Class.forName("net.minecraft.util.EnumParticleTypes");
        var particleType = particleClass.getField("ITEM_CRACK").get(null);

        var px = mcPlayer.posX;
        var py = mcPlayer.posY + 1.2;
        var pz = mcPlayer.posZ;

        var heldStack = mcPlayer.getHeldItemMainhand();
        var itemClass = java.lang.Class.forName("net.minecraft.item.Item");
        var getIdMethod = itemClass.getMethod("getIdFromItem", itemClass);
        var itemId = getIdMethod.invoke(null, heldStack.getItem());
        var meta = heldStack.getMetadata();

        var intArrayClass = java.lang.reflect.Array.newInstance(java.lang.Integer.TYPE, 0).getClass();
        var params = java.lang.reflect.Array.newInstance(java.lang.Integer.TYPE, 2);
        java.lang.reflect.Array.setInt(params, 0, itemId);
        java.lang.reflect.Array.setInt(params, 1, meta);

        var spawnMethod = world.getClass().getMethod("spawnParticle",
            particleClass,
            java.lang.Double.TYPE, java.lang.Double.TYPE, java.lang.Double.TYPE,
            java.lang.Integer.TYPE,
            java.lang.Double.TYPE, java.lang.Double.TYPE, java.lang.Double.TYPE,
            java.lang.Double.TYPE,
            intArrayClass);

        spawnMethod.invoke(world, particleType, px, py, pz, 12, 0.25, 0.15, 0.25, 0.1, params);
    } catch (e) {}
}

// ========== 唯一事件入口 ==========
function interact(e) {
    var p = e.player;
    var item = p.getMainhandItem();
    if (!item) return;
    var name = item.getDisplayName();

    // 1. 监牢钥匙合成
    if (name.equals(KEY_PART)) {
        var count = item.getStackSize();
        if (count >= 9) {
            if (count == 9) {
                p.setMainhandItem(null);
            } else {
                item.setStackSize(count - 9);
                p.setMainhandItem(item);
            }
            e.API.executeCommand(e.player.world, "mm i give " + p.getName() + " 监牢钥匙");
            p.playSound("entity.player.levelup", 1.0, 1.0);
            e.setCanceled(true);
        } else {
            p.message("§f合成需要§69个§b监牢钥匙的一部分§f在同一堆叠");
            p.message("§f当前碎片数量: §4" + count + "/9");
            p.playSound("entity.villager.no", 0.8, 1.0);
            e.setCanceled(true);
        }
        return;
    }

    // 2. 无限增殖的骨粉
    if (name.equals(GUFEN)) {
        e.API.executeCommand(e.player.world, "mm i give " + p.getName() + " 无限增殖的骨粉");
        e.setCanceled(true);
        return;
    }

    // 3. 无限香蕉进食
    if (name.contains(BANANA)) {
        var temp = p.getTempdata().get(BANANA);
        var now = new Date().getTime();

        if (p.getTempdata().get("无限香蕉_进食中")) return;

        if (temp != null && now - temp <= cd * 1000) {
            var remain = Math.ceil((cd * 1000 - (now - temp)) / 1000);
            p.message("§b无限香蕉§f冷却中，还剩余§e" + remain + "§f秒");
            return;
        }

        var mcPlayer = p.getMCEntity();
        var foodStats = getFoodStats(mcPlayer);
        var fields = foodStats && locateFoodFields(foodStats);
        if (foodStats == null || fields.foodLevel == null || fields.saturation == null) {
            p.message("§c[无限香蕉] 属性数据获取失败");
            return;
        }

        p.timers.forceStart(eatTimerId, 0, true);
        p.getTempdata().put("无限香蕉_进食中", now);
        p.getTempdata().put("无限香蕉_音效", now + eatSoundInterval);
        p.playSound("entity.generic.eat", 1.0, 1.0);
        e.setCanceled(true);
    }
}

function stopEating(p) {
    p.timers.stop(eatTimerId);
    p.getTempdata().remove("无限香蕉_进食中");
    p.getTempdata().remove("无限香蕉_音效");
}

function died(e) { stopEating(e.player); }
function logout(e) { stopEating(e.player); }

function timer(e) {
    if (e.id != eatTimerId) return;
    var p = e.player;
    var data = p.getTempdata();
    var start = data.get("无限香蕉_进食中");
    var now = Date.now();
    if (start == null) return stopEating(p);
    if (now - start < eatDuration) {
        if (now >= data.get("无限香蕉_音效")) {
            data.put("无限香蕉_音效", now + eatSoundInterval);
            p.playSound("entity.generic.eat", 0.9, 1.0);
        }
        return;
    }

    stopEating(p);
    var mcPlayer = p.getMCEntity();
    var foodStats = getFoodStats(mcPlayer);
    var fields = foodStats && locateFoodFields(foodStats);
    if (!fields || !fields.foodLevel || !fields.saturation) return;
    var newFood = Math.min(fields.foodLevel.getInt(foodStats) + hunger, 20);
    fields.foodLevel.setInt(foodStats, newFood);
    var newSat = Math.min(fields.saturation.getFloat(foodStats) + satiety, newFood);
    fields.saturation.setFloat(foodStats, newSat);
    p.playSound("entity.generic.burp", 0.6, 1.0);
    data.put(BANANA, now);
    spawnEatParticles(mcPlayer);
}

return { interact: interact, died: died, logout: logout, timer: timer };
})();

// ===== 05-投影石.js =====
var part_05_投影石 = (function () {
// sheet10 投影石
function interact(event) {
    var player = event.player;
    var item1 = player.mainhandItem;

    // 1. 基本守卫
    if (!item1 || item1.isEmpty()) return;
    if (player.world.getName() != 'world') return;
    if (event.type != 2) return;
   // if (!item1.displayName.contains('投影石')) return;
    if (!event.target) return; // 必须点到实体/方块

    var lore = item1.getLore();
    if (!lore || lore.length == 0) return;

    // 2. 用普通 for 循环，下标是数字
    for (var i = 0; i < lore.length; i++) {
        if (lore[i].contains("为你作战")) {
            //player.message("debug: matched line " + i + " / total " + lore.length);

            // 3. 关键修复：判断下一行存在
            if (i + 1 >= lore.length) {
                player.message("§cLore 格式错误：'为你作战' 必须是倒数第二行");
                return;
            }

            var nextLore = lore[i + 1];
            // 去掉前缀后 trim，避免 § 格式符和空格导致克隆名不匹配
            var cleanLore = nextLore.length >= 3
                ? nextLore.substring(2).trim()
                : nextLore.trim();

            //player.message("debug: spawning clone [" + cleanLore + "] in tab 9");

            try {
                // 4. spawnClone(x, y, z, tab, name)
                player.world.spawnClone(
                    event.target.x,
                    event.target.y + 1,
                    event.target.z,
                    9,
                    cleanLore
                );
            } catch (e) {
                player.message("§c召唤失败：" + e.getMessage());
                return;
            }

            // 5. 消耗物品
            if (item1.getStackSize() > 1) {
                item1.setStackSize(item1.getStackSize() - 1);
            } else {
                player.setMainhandItem(null);
            }
            return; // 匹配到就退出，避免重复触发
        }
    }
}

return { interact: interact };
})();

// ===== 玩家事件入口 =====
function interact(e) {
    part_04_钥匙骨粉香蕉.interact.call(this, e);
    part_05_投影石.interact.call(this, e);
}
function died(e) {
    part_04_钥匙骨粉香蕉.died.call(this, e);
}
function logout(e) {
    part_04_钥匙骨粉香蕉.logout.call(this, e);
}
function timer(e) {
    part_04_钥匙骨粉香蕉.timer.call(this, e);
}
