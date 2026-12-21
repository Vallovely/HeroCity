var pos=[
    {x:-3168,z:-2676,y:64},
    {x:-3166,z:-2676,y:62},
    {x:-3161,z:-2669,y:61},
    {x:-3158,z:-2664,y:61},
    {x:-3155,z:-2660,y:61},
    {x:-3151,z:-2655,y:55},
    {x:-3148,z:-2649,y:47},
    {x:-3147,z:-2641,y:46},
    {x:-3153,z:-2634,y:46},
    {x:-3161,z:-2629,y:46},
    {x:-3171,z:-2627,y:46},
    {x:-3182,z:-2623,y:46},
    {x:-3184,z:-2623,y:46},//len-1 13
    {x:-3187,z:-2623,y:46},//门 len 14
    ]
var len=pos.length
function interact(e){
    if(e.player.mainhandItem!=null&&(e.player.mainhandItem.displayName.contains('§E§L◇§5摇篮游行§e§l◇')||(e.player.mainhandItem.displayName.contains('§E§L◇§5PEN的摇篮游行§e§l◇'))&&e.player.name=="PEN")){
        if(!e.npc.getTimers().has(1)){
            yaolanreset(e)
            e.npc.world.setBlock(pos[0].x,pos[0].y,pos[0].z,"minecraft:sea_lantern",0)
            e.npc.getTimers().forceStart(1,0,true)
            e.npc.tempdata.put('stage',0)
            e.npc.tempdata.put('who',e.player)
        }else{
            e.npc.say('已有一个实例在运行')
        }
    }
}
function timer(e){
    if(e.id==1){
        var p=e.npc.tempdata.get('who')
        var stage=e.npc.tempdata.get('stage')
        if(1.5*distanceOfXZ(p,pos[stage])<=1){
            e.npc.tempdata.put('stage',++stage)
            p.message('你走在了第'+stage+'个海景灯上')
            if(stage==len-1){
                e.npc.world.setBlock(-3187,47,-2623,"minecraft:wooden_door",2)
                e.npc.world.setBlock(-3187,48,-2623,"minecraft:wooden_door",11)
                return;
            }
            if(stage==len){
                if(2*distanceOfXZ(p,pos[stage-1])){
                    p.setX(p.x+39)
                    p.setY(p.y+145)
                    p.setZ(p.z+281)
                }
                yaolanreset(e)
                return;
            }
            e.npc.world.setBlock(pos[stage].x,pos[stage].y,pos[stage].z,"minecraft:sea_lantern",0)
        }
    }
}
function distanceOfXZ(start,end){
    if(end!=undefined&&start!=undefined){
        return (start.x-end.x)*(start.x-end.x)+(start.z-end.z)*(start.z-end.z)
    }
}
function yaolanreset(e){
    for(var i=0;i<pos.length-1;i++){
        e.npc.world.getBlock(pos[i].x,pos[i].y,pos[i].z).setBlock(e.npc.world.getBlock(pos[i].x,pos[i].y-1,pos[i].z))
    }
    e.npc.world.setBlock(-3187,47,-2623,"minecraft:air",0)
    e.npc.world.setBlock(-3187,48,-2623,"minecraft:air",0)
    e.npc.getTimers().clear()
    e.npc.tempdata.clear()
}