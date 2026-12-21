var timer = 0;
function init(e){
    timer = 0;
}
function tick(e){
    var npc = e.npc;
    if(npc.isAlive()){
        if(timer%8==0){
            var entity=npc.world.getNearbyEntities(npc.pos,25,2);
            for(var i in entity){
                if((entity[i].getName().contains("司长")||entity[i].getName().contains("总管"))&&entity[i].getType()==2&&entity[i].getHealth()<entity[i].getMaxHealth()){
                    entity[i].setHealth(entity[i].getHealth()+npc.getHealth()*0.02);
                }
            }    
            if(timer%40==0){
                npc.say("粮草为我们治愈...")
            }
        }
        timer++;
    }
}
function died(e){
    timer = 0;
}