var ItemMatcher = {
    // 检查名字是否包含字符串
    nameContains: function(item, str) {
        var name = item.getDisplayName() || "";
        return name.indexOf(str) !== -1;
    },
    // 检查 Lore 的某一行是否包含字符串
    loreContains: function(item, str) {
        var lore = item.getLore();
        if (!lore) return false;
        // 使用原生循环遍历，比某些库更稳妥
        for (var i = 0; i < lore.length; i++) {
            if (lore[i].indexOf(str) !== -1) return true;
        }
        return false;
    }
};
/**
 * 逻辑映射表：结构化的分层配置
 */
var LogicMap = {
    "群体毒素": {
        defaultStats: function(){
            return { targets: [] };
        },
        static: {
            check: function(item) {
                return ItemMatcher.loreContains(item, "群体毒素");
            },
            ondamagedEntity: function(e, stats) {
                var time = java.lang.System.nanoTime()
                print("内部ondamagedEntity: " + time);
                var targets = stats.targets;
                // 检查是否已经存在目标
                for (var i = 0; i < targets.length; i++) {
                    if (targets[i] == e.target) {
                        return; // 已经存在目标，直接返回
                    }
                }
                targets.push(e.target);
                e.player.message(targets.length + " 个目标已被记录。");
                // 集满3个目标时触发范围伤害
                if (targets.length >= 3) {
                    for (var i = 0; i < targets.length; i++) {
                        try {
                            var entity = targets[i];
                            if (entity) {
                                entity.damage(e.damage*5);
                            }
                        } catch (err) {
                            print('群体毒素'+err);
                            continue;
                        }
                    }
                    // 清空列表
                    stats.targets = [];
                    e.player.message("范围伤害已触发！");
                }

            }
        }
    }
};

/**
 * 调度中心：双层匹配与独立保存系统
 */
function invokeEffects(eventName, e) {
    var time=java.lang.System.nanoTime()
    print(eventName + ": " + time);
    var player = e.player;
    var item = player.getMainhandItem();
    if (!item || item.isEmpty()) return;

    // --- 1. 静态缓存匹配 (物品发生变更时通过 refreshActiveEffects 触发重置) ---
    var activeStaticKeys = item.getTempdata().get("ActiveStaticKeys");
    if (!activeStaticKeys) {
        activeStaticKeys = [];
        for (var key in LogicMap) {
            if (LogicMap[key].static.check(item)) {
                activeStaticKeys.push(key);
            }
        }
        item.getTempdata().put("ActiveStaticKeys", activeStaticKeys);
    }

    // --- 2. 遍历执行 ---
    for (var key in LogicMap) {
        var logic = LogicMap[key];
        var statsKey = "Stats_" + key;
        
        // 判定逻辑是否激活
        var isStaticActive = (activeStaticKeys.indexOf(key) !== -1);
        var isDynamicActive = logic.dynamic && logic.dynamic.check && logic.dynamic.check(e);

        if (!isStaticActive && !isDynamicActive) continue;

        // 获取该 Key 的 stats 数据实例
        var stats = player.getTempdata().get(statsKey) || logic.defaultStats();

        // --- 3. 严格分步执行与保存 ---
        
        // A. 执行静态逻辑
        if (isStaticActive && typeof logic.static[eventName] === 'function') {
            logic.static[eventName](e, stats);
            // 静态执行完立即保存
            player.getTempdata().put(statsKey, stats);
        }
        
        // B. 执行动态逻辑
        if (isDynamicActive && typeof logic.dynamic[eventName] === 'function') {
            logic.dynamic[eventName](e, stats);
            // 动态执行完立即保存
            player.getTempdata().put(statsKey, stats);
        }
    }
}

/**
 * 钩子函数：物品更换时调用此函数刷新静态缓存
 */
function refreshActiveEffects(player) {
    var item = player.getMainhandItem();
    if (item) item.getTempdata().remove("ActiveStaticKeys");
}

/**
 * 事件入口
 */
function tick(e) { invokeEffects("onTick", e); }
function interact(e) { invokeEffects("onInteract", e); }
function damagedEntity(e) { invokeEffects("ondamagedEntity", e); }