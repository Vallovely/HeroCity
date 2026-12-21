//1.防枪主手右键格挡
function interact(c){
var p = c.player
var item = p.mainhandItem
for(var i = 23;i<27;i++){
    if( item.name.indexOf("gun") == i){
        p.message("§c枪类物品只能放在副手使用!")
        c.setCanceled(1)
    }
  }
}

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

//3挖掘机bug修复
function attack(event){
    var item1 = event.player.mainhandItem;
    var item2 = event.player.offhandItem;
    var lore = item1.getLore();
    var lore2 = item2.getLore();
    if(event.player.world.getName()=='world'){
        for(var i in lore){
            if(lore[i].contains("挖穿一切，直达地心!")){
                event.player.message('当前主手物品禁止在此世界使用')
                event.setCanceled(true)
                return;
            }
        }
        for(var j in lore2){
            if(lore2[j].contains("挖穿一切，直达地心!")){
                event.player.message('当前副手手物品禁止在此世界使用')
                event.setCanceled(true)
                return;
            }
        }
    }
}

function interact(event) {
    var item1 = event.player.mainhandItem;  
    var lore = item1.getLore();
    if(event.player.world.getName()=='world'&&event.type==2){
        for(var i in lore){
            if(lore[i].contains("召唤实体为你作战")){
                event.player.message(event.type)
                event.player.message(event.target.x)
                event.player.world.spawnClone(event.target.x,event.target.y+1,event.target.z,9,lore[i+1])
                if(event.player.mainhandItem.stackSize>1){
                    event.player.mainhandItem.setStackSize(event.player.mainhandItem.stackSize-1)  
                }else{
                    event.player.setMainhandItem(null)
                }
            }
        }
    }
}