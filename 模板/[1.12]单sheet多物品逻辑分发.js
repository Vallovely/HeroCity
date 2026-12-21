//逻辑映射表 (LogicMap) 定义了每个物品的行为逻辑
var LogicMap = {
    "example": {
        defaultStats: { cooldown: 0, timer: 0, spiralAngle: 0 },
        onInteract: function(e) {
        },
        
        onTick: function(e) {
        }
    }
};

//匹配规则
var Matchers = [
    {
        id: "example",
        check: function(item) {
            if (!item) return false;
            var name = item.getDisplayName();
            return name != null && name.contains("示例物品");
        }
    }
];

//执行
function invokeHandler(eventName, e, handler, key) {
    var data = e.player.getTempData();
    var stats = data.get("Stats_" + key);

    //stats初始化
    if (!stats || typeof stats !== 'object') {
        stats = JSON.parse(JSON.stringify(handler.defaultStats || {}));
    }

    //动态注入stats和save
    handler.stats = stats;
    handler.save = function() {
        e.player.getTempData().put("Stats_" + key, this.stats);
    };

    // 执行逻辑，并 this 指向 handler
    if (handler[eventName] && typeof handler[eventName] === 'function') {
        handler[eventName].call(handler, e);
    }
}
//事件分发
function handleEvent(eventName, e) {
    var item = e.player.getMainhandItem();
    if (item == null || item.isEmpty()) return;

    var targetKey = null;
    for (var i = 0; i < Matchers.length; i++) {
        if (Matchers[i].check(item)) {
            targetKey = Matchers[i].id;
            break;
        }
    }

    if (targetKey && LogicMap[targetKey]) {
        invokeHandler(eventName, e, LogicMap[targetKey], targetKey);
    }
}
//事件入口
function interact(e) { handleEvent("onInteract", e); }
function tick(e) { handleEvent("onTick", e); }
function timer(e) { handleEvent("onTimer", e); }