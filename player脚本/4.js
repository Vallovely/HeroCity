// 监牢钥匙合成脚本 - 只检查主手
var KEY_PART = "§b监牢钥匙的一部分";

function interact(e) {
    var p = e.player;
    var item = p.getMainhandItem();
    
    // 消耗9个主手手持物品，并给予新物品
    if (item && item.getDisplayName() == KEY_PART) {
        var count = item.getStackSize();        
        if (count >= 9) {
            if (count == 9) {
                p.setMainhandItem(null);
                e.API.executeCommand(e.player.world,"mm i give " + p.getName() + " 监牢钥匙");
            //p.message("§a§l合成成功！获得§5监牢钥匙");
            p.playSound("entity.player.levelup", 1.0, 1.0);
            e.setCanceled(true);
            } else {
                item.setStackSize(count - 9);
                p.setMainhandItem(item);
                e.API.executeCommand(e.player.world,"mm i give " + p.getName() + " 监牢钥匙");
            //p.message("§a§l合成成功！获得§5监牢钥匙");
            p.playSound("entity.player.levelup", 1.0, 1.0);
            e.setCanceled(true);
            }
        } else {
            // 数量不足提示
            p.message("§f合成需要§69个§b监牢钥匙的一部分&f在同一堆叠");
            p.message("§f当前碎片数量: §4" + count + "/9");
            p.playSound("entity.villager.no", 0.8, 1.0);
            e.setCanceled(true);
        }
    }
}