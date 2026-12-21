//可能含有可用的玩家视线函数，当然也是一个有线程管理的例子

var names="亡灵法杖"
function interact(e){
    var player=e.player
    if(player.isSneaking()&&player.getMainhandItem().getDisplayName().contains(names)){
        var temp=player.getTempdata().get(names)
        if(temp==null||new Date().getTime()-temp>120000){
            player.timers.forceStart(11,0,true)
        }else{
            player.message("§c召唤法杖冷却中，还剩余§6"+Math.ceil((120000-(new Date().getTime()-temp))/1000)+"§c秒")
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
        if(player.isSneaking()&&player.getMainhandItem().getDisplayName().contains(names)){
            if(player.getTempdata().get(names+"蓄力")==null){
                player.getTempdata().put(names+"蓄力",1)
            }else{
                e.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
                e.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+accumulatebar(player.getTempdata().get(names+"蓄力"),40)+',"color":"red"}');
                player.getTempdata().put(names+"蓄力",player.getTempdata().get(names+"蓄力")+1)
                particleLine(player.world, player.x, player.y+1.2, player.z, targetX, targetY+1.5, targetZ, 4, 'crit', 0, 0, 0, 0, 3, true, false);
                if(player.getTempdata().get(names+"蓄力")>=40){
                    /*执行效果*/
                    particleLine(player.world, player.x, player.y+1.2, player.z, targetX, targetY+1.5, targetZ, 4, 'happyVillager', 0, 0, 0, 0, 3, true, true);
                    /*执行效果*/
                    e.API.executeCommand(player.world,'title ' + player.getName() + ' title {"text":" "}');
                    e.API.executeCommand(player.world,'title ' + player.getName() + ' subtitle {"text":'+accumulatebar(player.getTempdata().get(names+"蓄力"),40)+',"color":"red"}');
                    player.getTempdata().remove(names+"蓄力")

                    player.getTempdata().put(names,new Date().getTime())
                    player.timers.stop(11)
                }
            }
        }else{
            player.getTempdata().remove(names+"蓄力")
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
function particleLine(world, x1, y1, z1, x2, y2, z2, resolution, particle, dx, dy, dz, dv, count, isBlocked, ifSpawn){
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
        //阻挡模块
        if(isBlocked){
            var block = world.getBlock(Math.floor(x),Math.floor(y),Math.floor(z));
            //world.setBlock(Math.floor(x),Math.floor(y),Math.floor(z),'minecraft:stone',0);
            if(!block.isAir()){
                if(ifSpawn){
                    world.spawnClone(x-(x2-x1)/total, y-(y2-y1)/total,z-(z2-z1)/total,4,"强化无头兵")
                }
                break;
            }
        }
        if(i==total-1&&ifSpawn){
            world.spawnClone(x, y, z,4,"强化无头兵")
        }
        //粒子生成
        world.spawnParticle(particle, x, y, z, dx, dy, dz, dv, count);        
    /** 
    *@param {IWorld} world 粒子所在世界实例
    *@param {String} particle 粒子名称
    *@param {Int} resolution 粒子节点密度 
    *@param {Int} delay 延迟步长
    *@param {Int} count 每节点粒子数
    *@param {Bool} isBlocked 可否被方块阻挡
    **/
    }
}

///无头兵///
var timer=0;
var life=150;
var isSaid=false;

function init(e){
timer=0;
isSaid=false;
}

function tick(e){
    e.npc.display.setTitle("Lv:95 召唤亡灵"+accumulatebar(life-timer,life));
    timer++;
    if(timer==life){
        e.npc.despawn();
    }
    if(isSaid==false&&e.npc.getTempdata().get('羊爆炸')==1){
        e.npc.say('吾本无头，何惧邪祭！');
        ball(e.npc.world, 'endRod', 3, e.npc.x, e.npc.y+1, e.npc.z, 10);
        isSaid=true;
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
    return bar+"§a";
}

function died(e){
    if(isSaid==true){
        e.npc.say('为君赴死..以报捣毁龙冥之恩！');
    }
}
function ball(world, particle, radius, Ox, Oy, Oz, dangle) {
    // 垂直角度：从0度（顶部）到90度（赤道）
    for (var theta = 0; theta <= 90; theta += dangle) {
        var thetaRad = theta * Math.PI / 180
        var sinTheta = Math.sin(thetaRad)
        var cosTheta = Math.cos(thetaRad)
        
        // 水平角度：完整的360度
        for (var phi = 0; phi < 360; phi += dangle) {
            var phiRad = phi * Math.PI / 180
            
            // 球坐标转直角坐标
            var x = Ox + radius * sinTheta * Math.cos(phiRad)
            var y = Oy + radius * cosTheta
            var z = Oz + radius * sinTheta * Math.sin(phiRad)
            
            world.spawnParticle(particle, x, y, z, 0, 0, 0, 0, 1)
        }
    }
}