function interact(e){
    var npc=e.npc;
    var entity=npc.world.getNearbyEntities(npc.pos,15,1);
    for(var i in entity){
        var items=entity[i].getInventory().getItems();
        for(var j in items){
            if(items[j].getFoodLevel()>=6){
                npc.say("§d吃掉了§a"+entity[i].getName()+"§d的§a"+items[j].getDisplayName());
                var size=items[j].getStackSize();
                if(size>1){
                    items[j].setStackSize(size-1);
                }else{
                    entity[i].getInventory().setSlot(0,null);
                }
            }
        }
    }
}