//sheet9
//枭首砍刀
function damagedEntity(e) {
    var p = e.player;
    
    // 获取玩家主手物品
    var item = p.mainhandItem
    
    // 检查是否是枭首大刀
    if (item && item.getDisplayName() == "§E§L◇§5枭首砍刀§e§l◇") {
        // 获取玩家生命值百分比
        var currentHealth = p.getHealth();
        var maxHealth = p.getMaxHealth();
        var healthPercentage = currentHealth / maxHealth;
        
        // 当生命值低于70%时，伤害为1.3倍
        if (healthPercentage < 0.7&&healthPercentage > 0.5) {
            var originalDamage = e.damage;
            e.damage = originalDamage * 1.3;
            }
         // 当生命值低于50%时，伤害为1.5倍
        if (healthPercentage < 0.5&&healthPercentage > 0.3) {
            var originalDamage = e.damage;
            e.damage = originalDamage * 1.5;
            }
            // 当生命值低于30%时，伤害翻倍
        if (healthPercentage < 0.3) {
            var originalDamage = e.damage;
            e.damage = originalDamage * 2;   
        }
    }
}