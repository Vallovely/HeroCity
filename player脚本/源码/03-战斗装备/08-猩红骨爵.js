//sheet8
//猩红骨爵副手
var heal=8 //回血数
var cd=30 //冷却（秒）
var level=2 //力量等级（已修正）
function kill(e){
    var items=e.player.getInventory().getItems()
    for(var i in items){
        if(items[i].getDisplayName().contains('§e§l◇§b猩红骨爵§e§l◇§f')){
            items[i].setCustomName('§e§l◇§4猩红骨爵§e§l◇§f')
        }
    }
}
function interact(e){
    var player=e.player
    if(player.getMainhandItem().getDisplayName().contains('§e§l◇§4猩红骨爵§e§l◇§f')){
        var temp=player.getTempdata().get("猩红骨爵")
        if(temp==null||new Date().getTime()-temp>cd*1000){
            player.setHealth(Math.min(player.getHealth()+heal,player.getMaxHealth()-0.01))
            player.addPotionEffect(5,10,level-1,true)//力量
            player.getTempdata().put("猩红骨爵",new Date().getTime())
            player.getMainhandItem().setCustomName('§e§l◇§b猩红骨爵§e§l◇§f')
        }else{
            player.message("§c猩红骨爵冷却中，还剩余§6"+Math.ceil((cd*1000-(new Date().getTime()-temp))/1000)+"§c秒")
        }
    }
}
