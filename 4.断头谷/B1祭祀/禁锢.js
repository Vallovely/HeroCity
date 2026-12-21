function circle(world,particle,radius,Ox,Oy,Oz,dangle){
    for (var angle = 0; angle < 360; angle += dangle) {
        var rad = angle * Math.PI / 180
        var x = Ox + radius * Math.cos(rad)
        var z = Oz + radius * Math.sin(rad)
        world.spawnParticle(particle, x, Oy, z, 0, 0, 0, 0, 1)
    }
}
var t=0
var height=5
var delaytime=1.3
var radius=5
var x=[]
var z=[]
function interact(e){
    e.npc.timers.forceStart(1,0,true)
}
function timer(e){
    var npc=e.npc
    var entities=npc.getWorld().getNearbyEntities(-2675.5,76.0625,-3105.5,40,1)
    if(e.id==1){
        for(var i=0;i<entities.length;i++){
            if(t==0){
                x[i]=entities[i].x
                z[i]=entities[i].z
            }
            var r=(entities[i].x-(-2675.5))*(entities[i].x-(-2675.5))+(entities[i].z-(-3105.5))*(entities[i].z-(-3105.5))
            if(r<=625){
                var Oy=76
                circle(npc.getWorld(),'endRod',radius,x[i],76.2,z[i],4)
                circle(npc.getWorld(),'endRod',radius,x[i],76.2+height*(1-t/(delaytime*20)),z[i],10)
                t++
                if(t>=delaytime*20){
                    if((entities[i].x-x[i])*(entities[i].x-x[i])+(entities[i].z-z[i])*(entities[i].z-z[i])<=25){
                        entities[i].addPotionEffect(2,5,255,true)
                        entities[i].addPotionEffect(8,5,255,true)
                    }else{
                        entities[i].damage(6)
                    }
                    t=0
                    npc.timers.stop(1)
                }
            }
        }
    }
}