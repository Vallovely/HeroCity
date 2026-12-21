function attack(e) {
    var targets = e.player.tempdata.get('3单位AOE_list') || [];
    for(var i = 0; i < targets.length; i++) {
        if (targets[i] == e.target) {
            return; // 已经存在目标，直接返回
        }
    }
    targets.push(e.target);
    e.player.tempdata.put('3单位AOE_list', targets);
    // 集满3个目标时触发范围伤害
    if (targets.length >= 3) {
        for (var i = 0; i < targets.length; i++) {
            try {
                var entity = targets[i];
                if (entity) {
                    entity.damage(50);
                }
            } catch (err) {
                // 忽略无效实体
            }
        }
        // 清空列表
        e.player.tempdata.remove('3单位AOE_list');
    }
}