function particleLine(npc, world, x1, y1, z1, x2, y2, z2, resolution, delay, particle, dx, dy, dz, dv, count, sound, isBlocked, damage, damagerange){
    var Thread = Java.type("java.lang.Thread");
    var thisThread = Java.extend(
        Thread,
        {run:function(){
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
                    //world.setBlock(Math.floor(x),Math.floor(y),Math.floor(z),'minecraft:stone',0);
                    if(!block.isAir()){
                        break;
                    }
                }
                //阻挡模块
                world.spawnParticle(particle, x, y, z, dx, dy, dz, dv, count);
                //粒子生成
                if(sound!=null){
                    world.playSoundAt(x, y, z, sound, 1, 1);
                }
                //音效模块
                if(damage!=0){
                    var entity = world.getNearbyEntities(x, y, z, damagerange, 0);
                    for(var j=0;j<entity.length;j++){
                        if(entity[j].type==1){//修改了只针对玩家的判定
                            entity[j].setMotionY(1);
                            entity[j].damage(damage);
                        }
                    }
                }//伤害模块
                Thread.sleep(delay);
            }
        }
        }
    )
    var final = new thisThread();
    final.start();
    /** 
    *@param {IWorld} world 粒子所在世界实例
    *@param {String} particle 粒子名称
    *@param {Int} resolution 粒子节点密度 
    *@param {Int} delay 延迟步长
    *@param {Int} count 每节点粒子数
    *@param {String} sound 音效名 默认null
    *@param {Bool} isBlocked 可否被方块阻挡
    *@param {Double} damage 造成的伤害 默认为0 
    **/
}
var state=0
var timer=[0,0]
var resetTimer=0
function init(e){
    state=0;
    timer=[0,0]
}
function tick(e){
    var npc =  e.npc;
    if(resetTimer==60&&state!=0){
        timer=[0,0];
        resetTimer=0;
        state=0;
        
    }
    if(npc.getAttackTarget()==null){
        resetTimer++;
        return;
    }
    var entity = npc.getWorld().getNearbyEntities(npc.x, npc.y, npc.z, 10, 1);
    if(state==0){
        if(timer[0]%20==0&&timer[0]!=0){
            var Thread = Java.type("java.lang.Thread");
            var skill = Java.extend(
                Thread,
                {run:
                    function(){
                        for(var i=0;i<entity.length;i++){
                            var theta=Math.atan2(entity[i].z-npc.z,entity[i].x-npc.x);
                            var theta1=theta+Math.PI/6
                            var theta2=theta-Math.PI/6
                            var x=npc.x+15*Math.cos(theta),z=npc.z+15*Math.sin(theta)
                            var x1=npc.x+15*Math.cos(theta1),z1=npc.z+15*Math.sin(theta1)
                            var x2=npc.x+15*Math.cos(theta2),z2=npc.z+15*Math.sin(theta2)
                            for(var j=0;j<5;j++){
                                particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x, npc.y+1, z, 2, 0, 'crit', 0, 0, 0, 0, 1, null, true, 0, 1);
                                particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x1, npc.y+1, z1, 2, 0, 'crit', 0, 0, 0, 0, 1, null, true, 0, 1);
                                particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x2, npc.y+1, z2, 2, 0, 'crit', 0, 0, 0, 0, 1, null, true, 0, 1);
                                Thread.sleep(100);
                            }
                            particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x, npc.y+1, z, 3, 10, 'endRod', 0.2, 0.2, 0.2, 0, 30, null, true, 20, 0.5);
                            particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x1, npc.y+1, z1, 3, 10, 'endRod', 0.2, 0.2, 0.2, 0, 30, null, true, 20, 0.5);
                            particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x2, npc.y+1, z2, 3, 10, 'endRod', 0.2, 0.2, 0.2, 0, 30, null, true, 20, 0.5);
                        }
                    }   
                }
            );
            var s = new skill();
            s.start();
        }
        timer[0]++
    }
    if(state==1){
        if(timer[1]==0){
            npc.say('风！狂乱起来吧！！哈哈哈哈！！！')
        }
        if(timer[1]%8==0&&timer[1]!=0){
            var Thread = Java.type("java.lang.Thread");
            var skill = Java.extend(
                Thread,
                {run:
                    function(){
                        var nums=[]
                        for (var i = 0; nums.length < 5; i++){
                            var randomNum = Math.random()*2*Math.PI;
                            var ifok = true;
                            for (var j = 0; j < nums.length; j++){
                                // 计算圆周上的最短距离
                                var diff = Math.abs(randomNum - nums[j]);
                                if(diff < Math.PI/4){
                                    ifok = false;
                                    break;
                                }
                            }
                            if(ifok){
                                nums.push(randomNum);
                            }
                        }
                        var x=[0,0,0,0,0]
                        var z=[0,0,0,0,0]
                        for(var i=0;i<nums.length;i++){
                            x[i]=npc.x+15*Math.cos(nums[i])
                            z[i]=npc.z+15*Math.sin(nums[i])
                        }
                        for(var j=0;j<5;j++){
                            for(var i=0;i<nums.length;i++){
                        
                                particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x[i], npc.y+1, z[i], 2, 0, 'crit', 0, 0, 0, 0, 1, null, true, 0, 1);
                            }
                            Thread.sleep(100);
                        }
                        for(var i=0;i<nums.length;i++){
                            particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, x[i], npc.y+1, z[i], 3, 10, 'endRod', 0.2, 0.2, 0.2, 0, 30, null, true, 30, 0.5);
                        }
                    }
                }
            )
            var s = new skill();
            s.start();
        }
        timer[1]++;
    }
}
function damaged(e){
    var npc =  e.npc;
    if(npc.getHealth() < npc.getMaxHealth() * 0.3&&state==0){
        state=1;
        timer[1]=0;
    }
}
function died(e){
    state=-1;
}