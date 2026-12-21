//sheet10
//投影石
function interact(event) {
    var item1 = event.player.mainhandItem;  
    var lore = item1.getLore();
    if(event.player.world.getName() == 'world' && event.type == 2){
        for(var i in lore){
            if(lore[i].contains("召唤力量投影为你作战")){
                event.player.message(event.type);
                event.player.message(event.target.x);
                
                // 获取下一行的lore
                var nextLore = lore[i+1];
                if(nextLore && nextLore.length >= 3) {
                    // 从第三个字符开始取（索引2）
                    var cleanLore = nextLore.substring(2);
                    
                    event.player.world.spawnClone(event.target.x, event.target.y + 1, event.target.z, 9, cleanLore);
                    
                    if(event.player.mainhandItem.stackSize > 1){
                        event.player.mainhandItem.setStackSize(event.player.mainhandItem.stackSize - 1);  
                    } else {
                        event.player.setMainhandItem(null);
                    }
                } else if(nextLore) {
                    // 如果长度小于3，直接使用原始字符串
                    event.player.world.spawnClone(event.target.x, event.target.y + 1, event.target.z, 9, nextLore);
                    
                    if(event.player.mainhandItem.stackSize > 1){
                        event.player.mainhandItem.setStackSize(event.player.mainhandItem.stackSize - 1);  
                    } else {
                        event.player.setMainhandItem(null);
                    }
                }
            }
        }
    }
}