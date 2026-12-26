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
