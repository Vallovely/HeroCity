//sheet11
//2.防弓0耐久继续射
function interact(event) {
    var item = event.player.mainhandItem;
    
    if (item != null && item.getDisplayName().contains("极光")||item.getDisplayName().contains("弓")) {
        var lore = item.getLore();
        
        for (var i in lore) {
            // 部分匹配：只要包含"耐久度: 0/"就禁止
            if (lore[i].contains("耐久度: 0/")) {
                event.setCanceled(true);
                event.player.message("§c武器耐久度已耗尽，无法使用！");
                return;
            }
        }
    }
}