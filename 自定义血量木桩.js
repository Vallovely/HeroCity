function chat(e){
    var player=e.player;
    if(e.player.getTempdata().get("木桩")==1){
        var entity=player.world.getNearbyEntities(player.pos,5,0);
        var health=parseInt(e.message,10)
        if(health>0){
            for(var i in entity){
                if(entity[i].getName()=="沙包烛光"){
                    if(health>entity[i].getMaxHealth()){
                        entity[i].say("§a"+e.player.getName()+"§d将沙包烛光血量设为了§a"+health+',§f烛光更加耐揍了呢§d❤');
                    }else if(health<entity[i].getMaxHealth()){
                        entity[i].say("§a"+e.player.getName()+"§d将沙包烛光血量设为了§a"+health+',§f烛光更加敏感了呢§d❤');
                    }else{
                        entity[i].say("§a"+e.player.getName()+"§d什么都没对我做呜呜");
                    }
                    entity[i].setMaxHealth(health);
                    entity[i].setHealth(health);
                }
            }
        }else{
            for(var i in entity){
                if(entity[i].getName()=="沙包烛光"){
                    entity[i].say("§d这不是一个合法的数字哦！！")
                }
            }
        }
        e.player.getTempdata().remove("木桩");
    }
}
function interact(e){
    e.player.getTempdata().put("木桩",1);
    npc.say("§d请§a"+e.player.getName()+"§d输入沙包烛光预期的血量！");
}


function interact(event){
    beginTime = new Date();//记录开始时间

    event.npc.say('已重置计时和dps计算.并且恢复生命值.请重新开始dps练习');
    event.npc.setHealth(32000);
}

function died(event){
    currentTime = new Date();
    battleTime = Math.round(( currentTime - beginTime)/1000 , 4 );
    dps = Math.round(32000/battleTime , 2);
    event.npc.say('战斗结束!你的战斗时间为:' + battleTime + '秒，dps为:' + dps + '。');
}

