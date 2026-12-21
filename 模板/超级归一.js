/**
 * 1. 逻辑映射表 (静态只读)
 * 逻辑函数只需专注于处理 stats 数据，无需关心底层保存逻辑。
 */
var LogicMap = {
    "群体毒素": {
        match: { lore: "群体毒素" },
        defaultStats: { targets: [],lastHealth: 0 },
        ondamagedEntity: function(e, stats) {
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
                        coutinue;
                    }
                }
                // 清空列表
                stats.targets = [];
                e.player.message("范围伤害已触发！");
            }
        },
    
    },
    
}

/**
 * 2. 识别引擎：负责从物品名称和 Lore 扫描提取逻辑 Key
 */
function scanAndGetKeys(item) {
    var foundKeys = [];
    var name = item.getDisplayName() || "";
    var javaLore = item.getLore();
    var lore = javaLore ? Array.prototype.slice.call(javaLore) : [];

    for (var key in LogicMap) {
        var rule = LogicMap[key].match;
        if (!rule) continue;
        
        var match = (rule.name && name.indexOf(rule.name) !== -1) || 
                    (rule.lore && lore.some(function(l) { return l.indexOf(rule.lore) !== -1; }));
        
        if (match) foundKeys.push(key);
    }
    return foundKeys;
}

/**
 * 3. 调度执行中心
 * 核心逻辑：懒加载 Key，自动注入状态，统一自动保存
 */
function invokeEffects(eventName, e) {
    var player = e.player;
    var item = player.getMainhandItem();
    if (!item || item.isEmpty()) return;

    // 懒加载：如果 Tempdata 为空(重启后)，自动重新扫描并补全
    var keys = item.getTempdata().get("LogicKeys");
    if (!keys || !Array.isArray(keys)) {
        keys = scanAndGetKeys(item);
        item.getTempdata().put("LogicKeys", keys);
    }

    // 遍历执行所有匹配的逻辑
    for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var handler = LogicMap[key];
        if (!handler) continue;

        // 获取该玩家该物品的状态 (每个玩家、每个物品实例隔离)
        var statsKey = "Stats_" + key;
        var stats = player.getTempdata().get(statsKey) || JSON.parse(JSON.stringify(handler.defaultStats));

        // 执行具体逻辑
        if (typeof handler[eventName] === 'function') {
            handler[eventName](e, stats);
        }

        // --- 自动保存 ---
        // 无论逻辑函数内修改了什么，执行完后统一由框架层自动写回
        player.getTempdata().put(statsKey, stats);
    }
}

/**
 * --- 事件入口 ---
 */
function tick(e) { invokeEffects("onTick", e); }
function interact(e) { invokeEffects("onInteract", e); }
function damagedEntity(e) { invokeEffects("ondamagedEntity", e); }
function timer(e) { invokeEffects("onTimer", e); }