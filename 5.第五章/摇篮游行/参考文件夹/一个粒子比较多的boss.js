//包含了粒子效果生成的函数、以及粒子的伤害判定实现方式、即先生成粒子、再判定会造成伤害的部分附近有哪些实体、并出伤（这里就可以内嵌弹反）
//不一定要用particleLine，这只是一个调用线程的方式，可以是任意形式的粒子
//以及一些可能用到的boss基本配置接口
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
                        if(entity[j]!=npc){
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
/*
一阶段
地上放置四个柱子
boss本体不可击退、无近战
每5秒发射血刺[2秒瞄准时间，发射瞬发]
受击后瞬移到最远柱子处，并在路径上留下血迹，若无柱子则瞬移到场地中央

二阶段 血量下降至60%
引爆所有柱子，向所有玩家释放血刺
开启近战
地面上留下血迹，玩家踩到血迹扣除
每10秒清理一次地面血迹.回复生命并向8个方向释放大血刺[无瞄准时间，速度较为缓慢]

三阶段 血量下降至20%
地面留下血迹，boss踩到血迹恢复1%生命
*/
//西北柱 -2800.5,86,-3200.5
//西南柱 -2800.5,86,-3188.5
//东北柱 -2790.5,86,-3200.5
//东南柱 -2790.5,86,-3188.5
//中心位置 -2795.5,85,-3194.5
//npc瞬移位置 -2795.5,85,-3194.5
//npc瞬移西北位置 -2799.5,85,-3199.5
//npc瞬移西南位置 -2799.5,85,-3189.5
//npc瞬移东北位置 -2791.5,85,-3200.5
//npc瞬移东南位置 -2791.5,85,-3189.5
var state = 0;
var timer = [0,0,0];//timer[0]为一阶段计时器，timer[1]为二阶段计时器
var p = [0,0,0,0];//西北，西南，东北，东南
var resetTimer =0;
function init(e){
    var npc = e.npc;
    //初始化柱子[]
    respwanZhu(npc.getWorld());
    p = [1,1,1,1];
    state=0;
    timer=[0,0,0];
    //清除地面血迹
}
function tick(e){
    var npc = e.npc;
    var entity=npc.getWorld().getNearbyEntities(npc.getX(), npc.getY(), npc.getZ(), 16, 1);
    //全局流血烫脚
    for(var i=0;i<entity.length;i++){
        if(npc.getWorld().getBlock(Math.floor(entity[i].getX()),Math.floor(entity[i].getY()),Math.floor(entity[i].getZ())).getName()=='minecraft:redstone_wire'){
            entity[i].damage(1);
        }
    }
    //脱战30秒以上重置   
    if(resetTimer==60&&state!=0){
        timer=[0,0,0];
        resetTimer=0;
        state=0;
        respwanZhu(npc.getWorld());
        p = [1,1,1,1];
    }
    if(npc.getAttackTarget()==null){
        resetTimer++;
        return;
    }
    //状态机
    if(state==0){
        if(timer[0]==0){
            npc.setPosition(-2795.5,85,-3194.5);
            npc.stats.setResistance(0,1);
            npc.stats.setResistance(3,2);//0,1,2,3近战，远程，爆炸，击退
            npc.stats.setResistance(1,2);
            npc.ai.setWalkingSpeed(0);
            npc.ai.setNavigationType(0);
            npc.say('尝尝我的血吧...')
        }
        //每7秒发射血刺[]
        if((timer[0]-4)%14==0){
            var Thread = Java.type("java.lang.Thread");
            var skill = Java.extend(
                Thread,
                {run:
                    function(){
                        for(var j=0;j<20;j++){
                            for(var i=0;i<entity.length;i++){
                                particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, entity[i].x, entity[i].y+1, entity[i].z, 2, 0, 'crit', 0, 0, 0, 0, 1, null, true, 0, 1);
                            }
                            Thread.sleep(100);
                        }
                        for(var j=0;j<1;j++){
                            for(var i=0;i<entity.length;i++){
                            particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, entity[i].x, entity[i].y+1, entity[i].z, 3, 0, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 1);
                            }
                        }
                    }   
                }
            );
            var s = new skill();
            s.start();
            npc.say('一阶段血刺')
        }
        timer[0]++;
    }
    if(state==1){
        //引爆所有柱子，向所有玩家释放血刺，瞬移至场地中央[]
        if(timer[1]==0){
            despawnZhu(npc.getWorld());
            npc.setPosition(-2795.5,85,-3194.5);
            var Thread = Java.type("java.lang.Thread");
            var skill = Java.extend(
                Thread,
                {run:
                    function(){
                        for(var j=0;j<10;j++){
                            for(var i=0;i<entity.length;i++){
                                particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, entity[i].x, entity[i].y+1, entity[i].z, 2, 0, 'crit', 0, 0, 0, 0, 1, null, true, 0, 1);
                            }
                            Thread.sleep(100);
                        }
                        for(var j=0;j<1;j++){
                            for(var i=0;i<entity.length;i++){
                            particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, entity[i].x, entity[i].y+1, entity[i].z, 3, 0, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 1);
                            }
                        }
                    }   
                }
            );
            var s = new skill();
            s.start();
            npc.say('二阶段开始，引爆柱子，释放血刺')
        }
        if(timer[1]==4){
            npc.stats.setResistance(3,1.5);//0,1,2,3近战，远程，爆炸，击退
            npc.stats.setResistance(1,1.5);
            npc.ai.setWalkingSpeed(4);
        }
        if(timer[1]%28==0&&timer[1]!=0){
            var Thread = Java.type("java.lang.Thread");
            var skill = Java.extend(
                Thread,
                {run:
                    function(){
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x+10, npc.y+1, npc.z+10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x+10, npc.y+1, npc.z-10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x-10, npc.y+1, npc.z+10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x-10, npc.y+1, npc.z-10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        Thread.sleep(2000)
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x+15, npc.y+1, npc.z, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x-15, npc.y+1, npc.z, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x, npc.y+1, npc.z+15, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x, npc.y+1, npc.z-15, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        Thread.sleep(2000)
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x+10, npc.y+1, npc.z+10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x+10, npc.y+1, npc.z-10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x-10, npc.y+1, npc.z+10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x-10, npc.y+1, npc.z-10, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x+15, npc.y+1, npc.z, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x-15, npc.y+1, npc.z, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x, npc.y+1, npc.z+15, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);
                        particleLine(npc, npc.getWorld(), npc.x, npc.y+1, npc.z, npc.x, npc.y+1, npc.z-15, 3, 100, 'reddust', 0, 0, 0, 0, 30, null, true, 10, 0.5);

                    }   
                }
            );
            var s = new skill();
            s.start();
            npc.say('二阶段定向血刺')
        }
        timer[1]++;
    }
    if(state==2){
        if(timer[2]==0){
            npc.say('终于到了这一步...')
            npc.setPosition(-2795.5,85,-3194.5)
            npc.stats.setResistance(3,2);//0,1,2,3近战，远程，爆炸，击退
            npc.stats.setResistance(1,1.2);
            npc.stats.setResistance(0,2);
            npc.ai.setWalkingSpeed(0);
        }
        if(timer[2]==3){
            replace(npc, Math.floor(npc.getX())-15, Math.floor(npc.getY()), Math.floor(npc.getZ())-15, Math.floor(npc.getX())+15, Math.floor(npc.getY()), Math.floor(npc.getZ())+15, true);
        }
        //踩到血迹恢复0.2%生命
        if(npc.getWorld().getBlock(Math.floor(npc.getX()),Math.floor(npc.getY()),Math.floor(npc.getZ())).getName()=='minecraft:redstone_wire'){
            npc.setHealth(npc.getHealth()+npc.getMaxHealth()*0.002);
            npc.say('三阶段回血')
        }
        if(timer[2]%50==0&&timer[2]!=0){
        }
        timer[2]++;
    }
}
function damaged(e){
    var npc = e.npc;
    //受伤流血
    npc.getWorld().setBlock(Math.floor(npc.getX()),Math.floor(npc.getY()),Math.floor(npc.getZ()),'minecraft:redstone_wire',0)
    if(state==0){
        if(npc.getHealth()<=npc.getMaxHealth()*0.7){
            state=1;
        }//状态切换0→1
    }
    if(state==0){
        //获取场上柱子状态
        p = ifZhuAlive(npc.getWorld());
        //瞬移到场上随机柱子[]
        var aliveP = [];
        for(var i=0;i<p.length;i++){
            if(p[i]==1){
                aliveP.push(i);
            }
        }
        if(aliveP.length!=0){
            var randIndex = Math.floor(Math.random()*aliveP.length);
            var targetP = aliveP[randIndex];
            if(targetP==0){
                npc.setPosition(-2799.5,85,-3199.5);
            }
            if(targetP==1){
                npc.setPosition(-2799.5,85,-3189.5);
            }
            if(targetP==2){
                npc.setPosition(-2791.5,85,-3199.5);
            }
            if(targetP==3){
                npc.setPosition(-2791.5,85,-3189.5);
            }
        }else{
            //无柱子则瞬移到场地中央
            npc.setPosition(-2795.5,85,-3194.5);
        }        
    }
    if(state==1){
        //状态切换1→2
        if(npc.getHealth()<=npc.getMaxHealth()*0.1){
            state=2;
        }
    }
}
function died(e){
    state=-1;
}

function ifZhuAlive(world){
    var e=world.getNearbyEntities(-2795.5,86,-3194.5,20,2);
    var p=[0,0,0,0]
    for(var i=0;i<e.length;i++){
        if(e[i].getName()=='西北柱'&&e[i].isAlive()){
            p[0]=1;
        }
        if(e[i].getName()=='西南柱'&&e[i].isAlive()){
            p[1]=1;
        }
        if(e[i].getName()=='东北柱'&&e[i].isAlive()){
            p[2]=1;
        }
        if(e[i].getName()=='东南柱'&&e[i].isAlive()){
            p[3]=1;
        }
    }
    return p;
}
function respwanZhu(world){
    var pillars = [
        {name: '西北柱', x: -2800.5, y: 86, z: -3200.5},
        {name: '西南柱', x: -2800.5, y: 86, z: -3188.5},
        {name: '东北柱', x: -2790.5, y: 86, z: -3200.5},
        {name: '东南柱', x: -2790.5, y: 86, z: -3188.5}
    ];
    
    for(var i = 0; i < pillars.length; i++) {
        var pillar = pillars[i];
        var found = false;
        var entities = world.getNearbyEntities(pillar.x, pillar.y, pillar.z, 5, 2);
        for(var j = 0; j < entities.length; j++) {
            if(entities[j].getName() == pillar.name) {
                found = true;
                break;
            }
        }
        if(!found) {
            world.spawnClone(pillar.x, pillar.y, pillar.z, 4, pillar.name);
        }
    }
}
function despawnZhu(world){
    var e=world.getNearbyEntities(-2795.5,86,-3194.5,20,2); 
    for(var i=0;i<e.length;i++){
        if(e[i].getName()=='西北柱'){
            e[i].damage(500);
        }
        if(e[i].getName()=='西南柱'){
            e[i].damage(500);
        }
        if(e[i].getName()=='东北柱'){
            e[i].damage(500);
        }
        if(e[i].getName()=='东南柱'){
            e[i].damage(500);
        }
    }
}
function meleeAttack(event){
    var npc=event.npc;
    if(state==0){
        event.setCanceled(true);
    }
}
function replace(npc,x1,y1,z1,x2,y2,z2,ifHeal){
    npc.stats.setResistance(3,2);//0,1,2,3近战，远程，爆炸，击退
    npc.stats.setResistance(1,1.2);
    npc.stats.setResistance(0,2);
    npc.ai.setWalkingSpeed(0);
    npc.ai.setNavigationType(1);//0地面，1飞行，2游泳
    var number=0;
    var Thread = Java.type("java.lang.Thread");
    var skill = Java.extend(
        Thread,
        {run:
            function(){
                npc.getTempdata().put('healing',1)
                for(var x=x1;x<=x2;x++){
                    for(var y=y1;y<=y2;y++){
                        for(var z=z1;z<=z2;z++){
                            if(npc.world.getBlock(x,y,z).getName()=='minecraft:redstone_wire'){
                                npc.world.setBlock(x,y,z,'minecraft:air',0);
                                number++;
                                particleLine(npc, npc.getWorld(), x+0.5, y, z+0.5, npc.x, npc.y+1.5, npc.z, 4, 10, 'happyVillager', 0, 0, 0, 0, 3, null, false, 0, 1)
                                Thread.sleep(200)
                                if(ifHeal==true){
                                    npc.setHealth(npc.getHealth()+npc.getMaxHealth()*0.002);
                                }
                            }
                        }
                    }
                }
                npc.getTempdata().put('healing',0)
                Thread.sleep(1300)
                npc.setMotionY(-3)
                Thread.sleep(200)
                npc.ai.setNavigationType(0);
                npc.ai.setWalkingSpeed(5);
                npc.stats.setResistance(3,1.7);
                npc.stats.setResistance(1,1.5);
                npc.stats.setResistance(0,1);
            }   
        }
        );            
    var s = new skill();
    s.start();
    var skill2 = Java.extend(
        Thread,
        {run:
            function(){
                for(var i=0;i<=100;i++){
                    if(npc.getTempdata().get('healing')==1&&i<=100){
                        npc.setPosition(npc.getX(),npc.getY()+0.05,npc.getZ());
                        Thread.sleep(50)
                    }
                }
            
            }
        }
    );
    var s2 = new skill2();
    s2.start();
    return number;
}