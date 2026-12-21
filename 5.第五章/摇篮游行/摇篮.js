// =========================================================
// CNPC 1.12.2 - 拉弥亚的摇篮 (多目标数组 + 独立状态追踪版)
// =========================================================

var TIMER_ID = 1001;
var DAMAGE_RATE = 0.5;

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
        lastPos: null,
        damage: getPingLuoSx(player,"Damage")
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

        // 每 40 Ticks 触发一次 3格范围 AOE 伤害与效果
        if ((tracker.landedTicks -1) % 20 == 0) {
            var nearby = world.getNearbyEntities(ipos, 4, 0);

            for (var j = 0; j < nearby.length; j++) {
                var target = nearby[j];

                // 排除玩家自己以及掉落物实体本身
                if (target.getType() === 1 || target.getName() === player.getName()) {
                    continue;
                }
                if (target == item) {
                    continue;
                }

                // 伤害 50 点 + 迟缓 IV 1秒
                try {
                    target.addPotionEffect(2, 1, 3, true);
                    target.damage(DAMAGE_RATE*(tracker.damage[0]+tracker.damage[1]));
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
/**
 * @param {IPlayer} player
 * @param {String} attributeName 
 * @returns 属性
 * @brief 获取player在SX-Attribute插件中的attributeName属性值
 * @version SX-Attribute 2.x
 * @author Ping_luo 2026/7/27
 */
function getPingLuoSx(player, attributeName) {
    try {
        //IPlayer转BukkitPlayer
        var Bukkit = Java.type("org.bukkit.Bukkit");
        var bukkitPlayer = Bukkit.getPlayer(player.getName());
        if (bukkitPlayer == null) return null;
        //访问SX类加载器
        var sx = Bukkit.getPluginManager().getPlugin("SX-Attribute");
        if (sx == null) sx = Bukkit.getPluginManager().getPlugin("SXAttribute");
        if (sx == null) return null;
        var loader = sx.getClass().getClassLoader();
        //获取java.lang.Class实例
        var sxClass = loader.loadClass("github.saukiya.sxattribute.SXAttribute");
        //对Class实例，反射使用静态方法getApi()，获取api实例
        var api = sxClass.getMethod("getApi").invoke(null);
        //主逻辑
        var data = api.getEntityAllData(bukkitPlayer);
        var subAttr = data.getSubAttribute(attributeName);
        if (subAttr == null) return [];
        return subAttr.getAttributes();
    } catch (e) {
        return [];
    }
}