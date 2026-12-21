var attackTime=0
var t=0
var height=5
var delaytime=1.3
var radius=4
var stage=0
var c=0
function init(e){
    attackTime=0
    t=0
    stage=0
    c=0
    e.npc.timers.clear()
}
function died(e){
    attackTime=0  
    t=0
    stage=0
    c=0
    e.npc.timers.clear()
}
function rangedLaunched(e){
    if(attackTime<220){
        attackTime++
    }
    if(attackTime==17){
        e.npc.say('抉择吧..牢笼中的束缚...或是笼外的死寂...')
    }
    if(attackTime%17==0){
        e.npc.timers.forceStart(2,0,true)
    }
    if(attackTime>=220){
        attackTime=0
    }
}
function damaged(e){
    if(!e.npc.isAlive()){
        return;
    }
    if(e.npc.getHealth()<=e.npc.getMaxHealth()*0.8&&stage==0){
        e.npc.world.spawnClone(-2675.5,76,-3099,4,'迷途的羔羊')
        stage=1
        e.npc.say('迷途的羔羊啊...那有为你长就的鲜草...')
    }
    if(e.npc.getHealth()<=e.npc.getMaxHealth()*0.5&&stage==1){
        e.npc.world.spawnClone(-2675.5,76,-3099,4,'迷途的羔羊')
        stage=2
        e.npc.say('迷途的羔羊啊...那有为你支起的屋舍...')
    }
    if(e.npc.getHealth()<=e.npc.getMaxHealth()*0.2&&stage==2){
        e.npc.world.spawnClone(-2675.5,76,-3099,4,'迷途的羔羊')
        
        e.npc.say('迷途的羔羊...那有你摘折下的头颅！')
        stage=-1
    }
}
function tick(e){
    
    if(stage==-1){
        c++
        if(c==5){
            e.npc.world.spawnClone(-2675.5,76,-3099,4,'迷途的羔羊')
        }
    }
}
function timer(e){
    var npc=e.npc
    var entities=npc.getWorld().getNearbyEntities(-2675.5,76.0625,-3105.5,40,1)
    if(e.id==2){
        for(var i=0;i<entities.length;i++){
            if(t==0){
                entities[i].getTempdata().put('断头谷大祭祀x',entities[i].x)
                entities[i].getTempdata().put('断头谷大祭司z',entities[i].z)
            }
            var r=(entities[i].x-(-2675.5))*(entities[i].x-(-2675.5))+(entities[i].z-(-3105.5))*(entities[i].z-(-3105.5))
            if(r<=625){
                var x=entities[i].getTempdata().get('断头谷大祭祀x')
                var z=entities[i].getTempdata().get('断头谷大祭司z')
                circle(npc.getWorld(),'endRod',radius,x,76.2,z,4)
                circle(npc.getWorld(),'endRod',radius,x,76.2+height*(1-t/(delaytime*20)),z,20)
                if(t>=delaytime*20){
                    if((entities[i].x-x)*(entities[i].x-x)+(entities[i].z-z)*(entities[i].z-z)<=25){
                        entities[i].addPotionEffect(2,2,255,true)
                    }else{
                        entities[i].damage(10)
                    }
                    entities[i].getTempdata().remove('断头谷大祭祀x')
                    entities[i].getTempdata().remove('断头谷大祭司z')
                }
            }
        }
        if(t>=delaytime*20){
            t=-1
            npc.timers.stop(2)
        }
        t++;
    }
    
}
function circle(world,particle,radius,Ox,Oy,Oz,dangle){
    for (var angle = 0; angle < 360; angle += dangle) {
        var rad = angle * Math.PI / 180
        var x = Ox + radius * Math.cos(rad)
        var z = Oz + radius * Math.sin(rad)
        world.spawnParticle(particle, x, Oy, z, 0, 0, 0, 0, 1)
    }
}