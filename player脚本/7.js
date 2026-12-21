//sheet7
//契约法杖和强化契约法杖
var names10="契约法杖"
function interact(e){
    var player=e.player
    if(player.isSneaking()&&player.getMainhandItem().getDisplayName().contains(names10)){
        var temp=player.getTempdata().get(names10)
        if(temp==null||new Date().getTime()-temp>120000){
            player.timers.forceStart(11,0,true)
        }else{
            player.message("§c契约法杖冷却中，还剩余§6"+Math.ceil((120000-(new Date().getTime()-temp))/1000)+"§c秒")
        }
    }
}
function timer(e){
    if(e.id==11){
        var player=e.player
        var coordinate=player.getMCEntity().func_70676_i(1);
        var f = coordinate.field_72450_a;
        var f1 = coordinate.field_72448_b;
        var f2 = coordinate.field_72449_c;
        var targetX = player.x + f * 7;
        var targetY = player.y + f1 * 7 
        var targetZ = player.z + f2 * 7;
        e.API.executeCommand(player.world,'title ' + player.getName() + ' times 0 20 20');
        if(player.isSneaking()&&player.getMainhandItem().getDisplayName().contains(names10)){
            if(player.getTempdata().get(names10+"蓄力")==null){
                player.getTempdata().put(names10+"蓄力",1)
            }else{
                e.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
                e.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+accumulatebar(player.getTempdata().get(names10+"蓄力"),40)+',"color":"red"}');
                player.getTempdata().put(names10+"蓄力",player.getTempdata().get(names10+"蓄力")+1)
                particleLine(player.world, player.x, player.y+1.2, player.z, targetX, targetY+1.5, targetZ, 4, 'crit', 0, 0, 0, 0, 3, true, false, null);
                if(player.getTempdata().get(names10+"蓄力")>=40){
                    var Strname;
                    if(player.getMainhandItem().getDisplayName().contains("强化契约法杖")){
                        Strname = "强化无头兵";
                    }else{
                        Strname = "契约无头兵";
                    }
                    particleLine(player.world, player.x, player.y+1.2, player.z, targetX, targetY+1.5, targetZ, 4, 'happyVillager', 0, 0, 0, 0, 3, true, true, Strname);
                    e.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
                    e.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+accumulatebar(player.getTempdata().get(names10+"蓄力"),40)+',"color":"red"}');
                    player.getTempdata().remove(names10+"蓄力")

                    player.getTempdata().put(names10,new Date().getTime())
                    player.timers.stop(11)
                }
            }
        }else{
            player.getTempdata().remove(names10+"蓄力")
            player.timers.stop(11)
        }
    }
}
function accumulatebar(now,total){
    var percent = now / total;
    var progress = Math.floor(percent * 20);
    var bar = "§7[";
    for(var i = 0; i < 20; i++){
        if (i < progress) {
            bar += "§a|";
        } else {
            bar += "§7|";
        }       
    }
    bar += "§7]";   
    return '"' + bar + '"';
}
function particleLine(world, x1, y1, z1, x2, y2, z2, resolution, particle, dx, dy, dz, dv, count, isBlocked, ifSpawn,strname){
    var Dx = x1-x2;
    var Dy = y1-y2;
    var Dz = z1-z2;
    var d = Math.pow(Dx*Dx+Dy*Dy+Dz*Dz,0.5);
    var total = Math.round(d*resolution);
    for(var i=0;i<total;i++){
        var progress = i/total;
        var x = x1+(x2-x1)*progress;
        var y = y1+(y2-y1)*progress;
        var z = z1+(z2-z1)*progress;
        if(isBlocked){
            var block = world.getBlock(Math.floor(x),Math.floor(y),Math.floor(z));
            if(!block.isAir()){
                if(ifSpawn){
                    world.spawnClone(x-(x2-x1)/total, y-(y2-y1)/total,z-(z2-z1)/total,4,strname)
                }
                break;
            }
        }
        if(i==total-1&&ifSpawn){
            world.spawnClone(x, y, z,4,strname)
        }
        world.spawnParticle(particle, x, y, z, dx, dy, dz, dv, count);        
    }
}