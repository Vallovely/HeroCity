function interact(e){
    attachGem(e, "攻击槽位", "§e§lA宝石", "攻击力", 10);
}
/**
 * 为手持装备镶嵌宝石属性的函数
 * @param {string} slotName 要查找的槽位名称（在lore中查找的字符串）
 * @param {string} offhandItemName 副手物品的名称（需完全匹配）
 * @param {string} attribute 属性名称
 * @param {number} value 属性数值
 */
function attachGem(e, slotName, offhandItemName, attribute, value) {
    var player = e.player;
    var mainhand = player.mainhandItem;
    var offhand = player.offhandItem;
    
    // 检查主手和副手物品是否存在
    if (!mainhand || !offhand) {
        player.message("§c请确保主手持装备，副手持宝石！");
        return;
    }
    
    // 检查副手物品名称是否匹配
    if (offhand.getDisplayName() !== offhandItemName) {
        player.message("§c副手物品不正确！");
        return;
    }
    
    // 获取主手物品的lore
    var lore = mainhand.getLore();
    if (!lore || lore.length === 0) {
        player.message("§c主手物品没有lore！");
        return;
    }
    
    var slotFound = false;
    var slotIndex = -1;
    
    // 遍历lore查找指定槽位
    for (var i = 0; i < lore.length; i++) {
        if (lore[i].contains(slotName)) {
            slotFound = true;
            slotIndex = i;
            break;
        }
    }
    
    if (!slotFound) {
        player.message("§c未找到指定的槽位：" + slotName);
        return;
    }
    
    // 创建新的lore数组
    var newLore = [];
    
    // 复制第0到i-1行的内容
    for (var j = 0; j <= slotIndex; j++) {
        if (j === slotIndex) {
            // 替换第i行为宝石名称
            newLore.push(offhandItemName);
        } else {
            newLore.push(lore[j]);
        }
    }
    
    // 在第i行后插入属性行
    var attributeLine = "§7" + attribute + ": +" + value;
    newLore.push(attributeLine);
    
    // 复制剩余的行（如果有的话）
    for (var k = slotIndex + 1; k < lore.length; k++) {
        newLore.push(lore[k]);
    }
    
    // 设置新的lore
    mainhand.setLore(newLore);
    
    // 消耗副手物品
    var newStackSize = offhand.getStackSize() - 1;
    if (newStackSize <= 0) {
        // 如果扣除后数量为0或更少，将副手设置为空
        player.offhandItem = null;
    } else {
        // 否则设置新的数量
        offhand.setStackSize(newStackSize);
    }
    
    player.message("§a成功镶嵌宝石！");
}

// 使用示例：
// 假设玩家主手持有装备，副手持有"A宝石"，装备lore中有一行包含"攻击槽位"
// 调用函数：attachGem("攻击槽位", "§e§lA宝石", "攻击伤害", 10)