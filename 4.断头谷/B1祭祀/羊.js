//羔羊

function init(e){
e.npc.timers.forceStart(1,0,true)
}
function timer(e){
    var n=e.npc
    if(e.id==1){
        n.navigateTo(n.x,n.y,n.z+1,1)
        n.setHome(n.x,n.y,n.z+1)
    }
}
function tick(e){
    if(!e.npc.isAlive()){
        return;
    }
    if(e.npc.world.getBlock(Math.floor(e.npc.x),Math.floor(e.npc.y-1),Math.floor(e.npc.z)).getName()=='minecraft:glass'){
        e.npc.setBurning(10)
        e.npc.ai.setWalkingSpeed(0)
        e.npc.damage(e.npc.maxHealth/5)
        e.npc.timers.stop(1)
        var entities = e.npc.world.getNearbyEntities(-2675.5,76.0625,-3105.5,40,1)
        for(var i=0;i<entities.length;i++){ 
            var r=(entities[i].x-(-2675.5))*(entities[i].x-(-2675.5))+(entities[i].z-(-3105.5))*(entities[i].z-(-3105.5))
            if(r<1225){
                var a=0;
                var en=e.npc.world.getNearbyEntities(entities[i].x,entities[i].y,entities[i].z,3,2)
                for(var j=0;j<en.length;j++){
                    if(en[j].getName().contains('无头兵')&&en[j].isAlive()){
                        en[j].damage(en[j].maxHealth/3)
                        en[j].getTempdata().put('羊爆炸',1)
                        a=1;
                        break;
                    }
                }
                if(a==0){
                    entities[i].damage(entities[i].maxHealth/8.8)
                }
            }
        }
    }
}
