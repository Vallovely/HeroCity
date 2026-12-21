/*
 * 拉米亚机制原型 | CNPC 1.12.2 风格 JS | 独立 NPC 脚本
 * NPC 编辑器：木偶职业、地面寻路、关闭闲逛和远程攻击，脚本负责重力、击退抗性和战斗移速，
 * 保留仇恨目标。center.y 填平台脚底高度，未填时取 NPC 原点 Y 和初始化的 X/Z。
 * 玩家侧沿用 参考文件夹/弹反.js 的 interact，别把其中 meleeAttack 一起装上。
 * 脚本攻击按 UUID 去重，仅命中场内玩家。原版雷击由游戏处理，天气影响整个世界。
 * 仅约束圆形边界，未做实体柱或墙的遮挡判定。
 */
var L = {
    center:null, // 例如 {x:100.5,y:65,z:100.5}
    radius:24, landingInset:3, pillarHeight:7, pillarClearance:2.5, timer:7301, key:"lamia_v1",
    second:0.65, third:0.30, parryMs:400, puppet:true, preview:false, // 演示自动轮转，右键跳到下一阶段
    debug:'', // 单招循环，例如 diagonal、dash、redDash、airDash、airRedDash、spin
    red:"reddust", blue:"magicCrit", reach:3, blade:5.5, bladeScale:1,
    polearm:"variedcommodities:iron_glaive", // 设为空字符串可完全保留手持物
    damage:{spear:6, scythe:4, dash:6, slash:4, spin:5}, blueDamageScale:0.7,
    parryRadius:64, parryVolume:0.85, parryPitch:1.9,
    bgm:true,
    // intro 已拼入循环段，减少客户端重新加载的次数。单位为毫秒。
    music:{
        1:{loop:["lamia:stage1_loop",163120]},
        2:{intro:["lamia:stage2_intro",92000],loop:["lamia:stage2_loop",104000]},
        3:{intro:["lamia:stage3_intro",120810],loop:["lamia:stage3_loop",106810]}
    },
    ringBolts:24, innerBolts:5,
    jumpTicks:9, charge:24, dashWind:15, airDashWind:4, blueRatio:0.6, volleyGap:8,
    warning:20, bladeRest:12, bladeSpacing:0.36,
    slashWind:{
        1:{cut:16,reverse:16,lift:16,down:16,spin:16},
        2:{cut:14,reverse:9,lift:22,down:10,spin:18},
        3:{cut:12,reverse:8,lift:18,down:8,spin:13}
    },
    bladeRadius:1.6, impactRadius:2.2, bladeExtra:2,
    spearSpeed:5, dashSpeed:6, through:3, dashRecovery:3, scytheProgress:[0,0.34,1],
    orbitScale:0.82, orbitHeight:8, orbitWave:1.2, wavesPerTurn:3,
    entranceTicks:100, stepRadius:3, stepGap:40, volleyRest:20,
    waterCount:120, waterHeight:12.5,
    orbitDegreesPerTick:3, orbitMin:1.2, orbitMax:1.6, meleeSpeed:5, recoverySpeed:2,
    slashThrough:3, slashMax:8, jumpPause:8, jumpBack:5
};
function pos(e){return {x:e.getX(),y:e.getY(),z:e.getZ()};}
function add(a,b,k){return {x:a.x+b.x*k,y:a.y+b.y*k,z:a.z+b.z*k};}
function up(a,h){return {x:a.x,y:a.y+h,z:a.z};}
function dir(deg){var t=deg*Math.PI/180;return {x:-Math.sin(t),y:0,z:Math.cos(t)};}
function yaw(a,b){return Math.atan2(a.x-b.x,b.z-a.z)*180/Math.PI;}
function dot(a,b){return a.x*b.x+a.y*b.y+a.z*b.z;}
function dist(a,b){var d=add(a,b,-1);return Math.sqrt(dot(d,d));}
function mix(a,b,t){return add(a,add(b,a,-1),t);}
function floorAt(s,a){return {x:a.x,y:s.c.y,z:a.z};}
// 阶段、轮次和落地时复位高度，近战连击中不干预寻路和动量。
function ground(n,s){
    if(Math.abs(n.getY()-s.c.y)>0.0001)move(n,floorAt(s,pos(n)));
}
function staysAirborne(a){
    return a==="orbit"||a==="pillar"||a==="ascend"||a==="volley"||a==="hover";
}
function radial(s,a){return dist(s.c,floorAt(s,a));}
function landingRadius(){return Math.max(0,L.radius-L.landingInset);}
function bound(s,a,limit){
    if(limit==null)limit=L.radius;
    var r=radial(s,a);
    return r<=limit ? a : mix(up(s.c,a.y-s.c.y),a,limit/r);
}
function move(n,a){n.setPosition(a.x,a.y,a.z);}
// 仅战斗瞬移触发一次，连续位移和复位不播放。
function blinkTo(n,to){
    var from=pos(n),length=dist(from,to);
    move(n,to);
    if(length<0.1)return;
    var steps=Math.max(2,Math.ceil(length*2));
    for(var i=0;i<=steps;i++){
        var p=mix(from,to,i/steps);
        n.world.spawnParticle("portal",p.x,p.y+0.95,p.z,0.13,0.32,0.13,0.12,
            i===0||i===steps?10:2);
    }
    n.world.playSoundAt(n.getPos(),"minecraft:entity.endermen.teleport",0.9,1.1);
}
// 先尝试完整距离，再缩短。贴边朝外无解时保留角度并投影回场内。
function blink(n,s,p,angle,r){
    var base=floorAt(s,p), first=angle+Math.random()*40-20;
    for(var d=r;d>=1.5;d-=0.5){
        for(var i=0;i<10;i++){
            var a=add(base,dir(i===0?first:angle-20+(i-1)*5),d);
            if(radial(s,a)<=landingRadius()){blinkTo(n,a);return;}
        }
    }
    blinkTo(n,bound(s,add(base,dir(first),r),landingRadius()));
}
// 只跳过距离目标眼睛过近的采样点，命中范围保持不变。
var lamiaEye=null;
function purpleDot(n,p){
    n.world.spawnParticle("reddust",p.x,p.y,p.z,0.94,0.12,1,1,0);
}
function purpleFog(n,p,r,h,count){
    for(var i=0;i<count;i++){
        var v=add(p,dir(Math.random()*360),r*Math.sqrt(Math.random()));
        purpleDot(n,up(v,(Math.random()*2-1)*h));
    }
}
function line(n,a,b,color,density){
    var count=Math.max(1,Math.ceil(dist(a,b)*(density||3)));
    for(var i=0;i<=count;i++){
        var v=mix(a,b,i/count);
        if(lamiaEye&&dist(v,lamiaEye)<0.98)continue;
        if(color==="purple")purpleDot(n,v);
        else n.world.spawnParticle(color,v.x,v.y,v.z,0,0,0,0,1);
    }
}
// 各行依次为头、左臂、持刀右臂、躯干、左腿、右腿的 XYZ 角度偏移。
// 零位 180°。以正向挥刀为例：右侧拉刀、过中线、左侧随挥、回到架势。
var poses={
    kneel:  [25,-6,0, -46,8,-12,  -12,-18,13,  38,8,0,  -19,0,0,19,0,0],
    guard:  [3,-6,0,  -22,-12,-14, -38,14,22,   5,9,0,    -12,0,-6, 13,0,7],
    load:   [8,16,5,  -65,-18,-22,  34,-25,57,  18,-32,-8, -26,0,-9, 23,0,9],
    across: [5,-16,-4,-28,16,-35,  -43,52,-28,  14,32,6,   21,0,-9,-25,0,8],
    highL:  [-7,-14,4, 26,0,-37,  -134,40,-39, -6,31,8,    20,0,-8,-26,0,9],
    highR:  [-5,15,-4,-50,-12,-25,-138,-36,51, -4,-30,-7, -22,0,-7,19,0,9],
    low:    [13,7,0,  -65,0,-35,    9,4,10,    26,-10,0,  -32,0,-9,25,0,9],
    lift:   [-14,-7,0, 31,0,-28,  -164,6,12,  -12,12,0,    20,0,-6,-29,0,6],
    above:  [-10,8,0, -84,-12,-12,-166,-9,13,  -8,-14,0,  -14,0,-7,17,0,6],
    down:   [17,-8,0,  30,0,-32,   -41,14,-6,  31,17,0,    22,0,-8,-32,0,8],
    coil:   [8,23,5,  -67,-32,-20,  12,-36,75, 14,-43,-9, -28,0,-8,23,0,10],
    turn:   [2,-12,0, -20,0,-65,   -84,-35,36,  9,19,4,    11,0,-9,-17,0,9],
    brace:  [8,0,0,   -22,-12,-14,  14,-12,35, 23,-10,0,  -29,0,-6,28,0,8],
    jump:   [-8,4,-3, -22,-12,-14,  28,-12,40,-10,-9,3,   -32,0,-6,26,0,8],
    air:    [9,12,0,  -53,0,-37,   -76,-30,64, -7,-22,6,  -25,0,-7,23,0,8],
    throwA: [9,16,3,  -22,-12,-14,-171,-18,20,-13,-35,7,  -30,0,-5,24,0,9],
    throwB: [14,-9,0, -22,-12,-14, -48,12,-8,  27,26,-6,   23,0,-6,-25,0,9],
    rush:   [-12,0,0,  38,0,-19,    44,0,27,   36,0,0,     29,0,-4,42,0,6],
    call:   [0,9,3,  -112,-18,-42, -22,-12,44, -5,-18,3,  -15,0,-7,13,0,8],
    cast:   [9,-7,-3, -66,15,8,     18,0,25,   17,22,-4,   17,0,-5,-21,0,8],
    weak:   [33,0,8,  -17,0,-8,    -16,0,12,   23,0,7,    -15,0,-4,12,0,5]
};
function putFrame(job,offset,name){
    var p=poses[name];
    for(var i=0;i<6;i++){
        var part=job.getPart(i+offset),j=3*i;
        part.disabled=false;
        part.setRotation(180+p[j],180+p[j+1],180+p[j+2]);
    }
}
// 该版 CNPC 在两组木偶姿态间余弦往返。到达终点就固定，避免反向回放。
function rig(n,from,to,speed){
    if(!L.puppet||n.job.getType()!==9)return;
    var j=n.job;
    j.whileStanding=true;j.whileMoving=true;j.whileAttacking=true;
    j.setIsAnimated(false);
    putFrame(j,0,from);
    if(to){
        putFrame(j,6,to);
        j.setAnimationSpeed(speed);
        j.setIsAnimated(true);
    }
    n.updateClient();
}
function tween(n,s,to,speed){
    var from=s.stance||"guard";
    if(from===to)return;
    rig(n,from,to,speed);
    s.stance=to;
    s.left=[80,48,26,20,14,8,6,4][speed];
}
function finishFrame(n,s){
    if(s.left && --s.left===0)rig(n,s.stance);
}
var meleePoses={
    cut:["load","highL"],reverse:["across","highR"],lift:["low","lift"],
    down:["above","down"],spin:["coil","turn"]
};
function inCombo(a){return a==="pause"||!!meleePoses[a];}
function walking(n,inMelee,recovering){
    // 1.12.2 的参数是 NoGravity。整套近战保持重力，让地面 AI 在落地后寻路。
    n.getMCEntity().func_189654_d(!inMelee);
    n.ai.setWalkingSpeed(!inMelee?0:recovering?L.recoverySpeed:L.meleeSpeed);
}
function parrySpark(n,p){
    var angle=p.getRotation(),side=dir(angle+90);
    var center=up(add(pos(p),dir(angle),1.15),1.32);
    var phase=Math.random()*Math.PI;
    // 1.12.2 的红石粉粒子在 count=0 时用偏移量指定 RGB。
    for(var i=0;i<8;i++){
        var a=phase+i*Math.PI/4,r=i%2?0.12:0.26;
        var v=up(add(center,side,r*Math.cos(a)),r*Math.sin(a));
        n.world.spawnParticle("reddust",v.x,v.y,v.z,1,i%2?0.85:0.62,0.06,1,0);
    }
}
function parrySound(n,center){
    var players=n.world.getAllPlayers();
    for(var i=0;i<players.length;i++){
        if(dist(pos(players[i]),center)<=L.parryRadius)
            players[i].playSound("minecraft:block.anvil.place",L.parryVolume,L.parryPitch);
    }
}
// 1.12.2 原版 WorldInfo，与 weather 指令使用相同的天气标志和计时器。
function arenaWeather(n,stage){
    var info=n.world.getMCWorld().func_72912_H();
    var duration=stage?24000:6000;
    info.func_176142_i(stage?0:duration);
    info.func_76080_g(duration);
    info.func_76090_f(duration);
    info.func_76084_b(stage>0);
    info.func_76069_a(stage===3);
}
function randomArenaPoint(center){
    // 圆盘面积与半径平方成正比，等面积区域等概率。
    return add(center,dir(360*Math.random()),L.radius*Math.sqrt(Math.random()));
}
function stormTick(n,s){
    if(s.stage!==3||s.boltTick==null||n.tempdata.has(L.key+"_clear"))return;
    var t=s.boltTick++,p;
    // 转阶段时从随机起点绕完整一周，随后每隔 4 tick 在圆盘内落一道雷。
    if(t<L.ringBolts){
        p=add(s.c,dir(s.boltAngle+360*t/L.ringBolts),L.radius);
    }else{
        var elapsed=t-L.ringBolts;
        if(elapsed>=4*L.innerBolts){s.boltTick=null;return;}
        if(elapsed%4!==0)return;
        p=randomArenaPoint(s.c);
    }
    n.world.thunderStrike(p.x,p.y,p.z);
}
function hit(n,s,a,b,width,kind,red,nearby){
    var v=add(b,a,-1),len2=dot(v,v),list=nearby;
    if(!list){
        var m=add(a,v,0.5);
        list=n.world.getNearbyEntities(m.x,m.y,m.z,Math.ceil(Math.sqrt(len2)/2+width+2),1);
    }
    for(var i=0;i<list.length;i++){
        var p=list[i], id=String(p.getUUID()), q=up(pos(p),0.9);
        if(!p.isAlive()||s.hit[id]||radial(s,q)>L.radius)continue;
        var t=dot(add(q,a,-1),v)/Math.max(0.00001,len2);
        if(dist(q,add(a,v,Math.max(0,Math.min(1,t))))>width)continue;
        s.hit[id]=true;
        var stamp=p.tempdata.get("上次弹反时间"), dt=Date.now()-Number(stamp);
        if(red && stamp && dt>=0 && dt<=L.parryMs){
            p.tempdata.put("上次弹反时间","real");
            parrySound(n,s.c);
            parrySpark(n,p);
            p.message("§a弹反成功");
        }else{
            if(s.demo)continue;
            var Source=Java.type("noppes.npcs.NpcDamageSource");
            var amount=L.damage[kind];
            if(!red&&(kind==="dash"||kind==="spear"))amount*=L.blueDamageScale;
            var damaged=p.getMCEntity().func_70097_a(new Source("mob",n.getMCEntity()),amount);
            if(damaged&&red&&kind==="spear"&&p.isAlive()){
                // CNPC 的持续时间单位是秒。药水接口不可用时不打断连招。
                try{p.addPotionEffect(2,1,0,false);}catch(ignored){}
            }
        }
    }
}
// 只在已有场内目标时放宽仇恨距离。保存原值以便战斗中重载后也能恢复。
function combatRange(n,active){
    var key=L.key+"_aggro",data=n.getStoreddata(),stats=n.getStats();
    var range=stats.getAggroRange();
    if(active){
        var needed=Math.ceil(Math.sqrt(4*L.radius*L.radius+L.pillarHeight*L.pillarHeight));
        if(range<needed){
            if(!data.has(key))data.put(key,range);
            stats.setAggroRange(needed);
        }
    }else if(data.has(key)){
        stats.setAggroRange(Number(data.get(key)));
        data.remove(key);
    }
}
// 单独使用 music 分类。音源置于听者处，立体声 OGG 不随 Boss 移动。
function stopBgm(n){
    var key=L.key+"_bgm", raw=n.tempdata.get(key);
    if(!raw)return;
    n.tempdata.remove(key);
    // 兼容旧版只存声音 ID 的战斗。
    if(String(raw).indexOf("lamia:")===0){
        n.executeCommand("stopsound @a music "+raw);
        return;
    }
    var listeners=JSON.parse(String(raw));
    for(var id in listeners)stopListener(n,listeners[id]);
}
function stopListener(n,entry){
    n.executeCommand("stopsound "+entry.name+" music "+entry.sound);
}
function syncBgm(n,s,k,opening){
    var key=L.key+"_bgm",raw=n.tempdata.get(key);
    var listeners=raw?JSON.parse(String(raw)):{},seen={},changed=false;
    var players=n.world.getAllPlayers(),track=L.music[k],now=Date.now();
    var radius=2*L.radius,volume=Math.max(1,Math.ceil(2*radius/16));
    var clip=opening&&track.intro?track.intro:track.loop;
    for(var i=0;i<players.length;i++){
        var p=players[i];
        if(dist(pos(p),s.c)>radius)continue;
        var id=String(p.getUUID()),entry=listeners[id];
        seen[id]=true;
        if(entry&&now<entry.end)continue;
        var name=String(p.getName());
        n.executeCommand("playsound "+clip[0]+" music "+name+" "+p.getX()+" "+p.getY()+" "+p.getZ()+" "+volume+" 1");
        listeners[id]={name:name,sound:clip[0],end:now+clip[1]};
        changed=true;
    }
    for(var uid in listeners){
        if(seen[uid])continue;
        stopListener(n,listeners[uid]);
        delete listeners[uid];changed=true;
    }
    if(changed)n.tempdata.put(key,JSON.stringify(listeners));
}
function init(e){
    var n=e.npc;
    n.display.setVisible(0);
    stopBgm(n);
    n.timers.stop(L.timer);
    n.tempdata.remove(L.key+"_clear");
    arenaWeather(n,0);
    combatRange(n,false);
    n.getStats().getMelee().setStrength(0);
    // CNPC 抗性槽 3 为击退，界面百分比 = (内部值 - 1) × 100。
    n.getStats().setResistance(3,2);
    walking(n,false);
    if(L.preview){
        n.display.setName("拉米亚");
        n.setHealth(n.getMaxHealth());
    }
    // 仅替换空手或原型使用的普通铁剑，不覆盖自定义物品。
    if(L.polearm){
        var item=n.getMainhandItem();
        if(!item||item.isEmpty()||(String(item.getName())==="minecraft:iron_sword" &&
           !item.hasNbt()&&!item.hasCustomName()&&!item.isEnchanted()&&item.getItemDamage()===0)){
            var weapon=n.world.createItem(L.polearm,0,1);
            if(weapon&&!weapon.isEmpty())n.setMainhandItem(weapon);
        }
    }
    var home=pos(n);
    home.y=L.center?L.center.y:n.getHomeY();
    if(L.preview&&L.center)home=L.center;
    move(n,home);
    n.tempdata.put(L.key,JSON.stringify({c:L.center||home,home:home,stage:0}));
    rig(n,"guard");
    // 这个版本用 ticks-- 判断，传 0 才是每游戏 tick 回调一次。
    n.timers.forceStart(L.timer,0,true);
}
function meleeAttack(e){e.setCanceled(true);}
function died(e){
    var n=e.npc;
    n.display.setVisible(0);
    stopBgm(n);
    n.timers.stop(L.timer);n.tempdata.remove(L.key);
    arenaWeather(n,0);
    combatRange(n,false);walking(n,false);
}
function kill(e){
    if(!e.entity||e.entity.getType()!==1)return;
    e.npc.display.setVisible(0);
    // 击杀事件可能在伤害结算中同步触发，单独标记，避免计时器回写覆盖。
    e.npc.tempdata.put(L.key+"_clear",1);
    stopBgm(e.npc);
    arenaWeather(e.npc,0);
}
function orbitRadius(){return L.radius*L.orbitScale;}
function orbitTrail(n,s,point){
    // 只补绘刚游过的路径，尾端逐渐变细。
    var head=up(point,0.9),tail=s.trailHead||head;
    var samples=Math.max(3,Math.ceil(dist(head,tail)*5));
    for(var i=1;i<=samples;i++){
        var u=i/samples,p=mix(tail,head,u);
        n.world.spawnParticle("reddust",p.x,p.y,p.z,0.16,0.72,1,1,0);
        if(i%2===0)n.world.spawnParticle(L.blue,p.x,p.y,p.z,0.12*u,0.16*u,0.12*u,0,2);
    }
    n.world.spawnParticle("endRod",head.x,head.y,head.z,0.12,0.14,0.12,0.01,2);
    s.trailHead=head;
}
function enter(n,s,k){
    n.display.setVisible(0);
    if(s.action==="cut"||s.action==="reverse"){n.setMotionX(0);n.setMotionZ(0);}
    if(k===0||s.stage===0)n.tempdata.remove(L.key+"_clear");
    stopBgm(n);
    if(!n.tempdata.has(L.key+"_clear")){
        if(k&&L.bgm)syncBgm(n,s,k,true);
        arenaWeather(n,k);
    }
    s.waterAge=null;
    s.boltTick=k===3?0:null;
    if(k===3)s.boltAngle=360*Math.random();
    if(!L.preview)combatRange(n,k>0);
    s.shots=[];s.doneAt=null;
    walking(n,false);rig(n,"guard");s.left=0;s.stance="guard";
    ground(n,s);
    s.stage=k;s.action=null;s.previous=null;s.queue=[];s.rounds=0;
    if(k===1)s.queue=["entrance","red"];
    if(k===2)s.queue=["surge"];
    if(k===3)s.queue=["ascend","volley","hover","airDash"];
}
function refill(s){
    if(s.stage===3){
        s.queue=[
            "cut","reverse","lift","down","spin","red3","dash",
            "vertical","cut","diagonal","reverse","sweep","lift","down","blue2",
            "redDash","cut","reverse","pause","cut","reverse","spin","red3","dash"
        ];
        return;
    }
    if(s.stage===2){
        var air=Math.random()<0.5?"airRedDash":"airDash";
        var middle=Math.random()<0.5?"redDash":"dash";
        var opposite=middle==="redDash"?"dash":"redDash";
        s.queue=["orbit",air,"cut","reverse","lift","down","red2",
            middle,"lift","cut","reverse","spin","blue",opposite,
            "vertical","diagonal","sweep","red"];
        return;
    }
    s.queue=["vertical","diagonal","sweep","cut","reverse","spin","red",
        "vertical","diagonal","sweep","lift","spin","blue","weakV","weakD","weakV"];
}
// 仅限测试克隆，允许创造模式右键观看，不修改仇恨和生命值
function interact(e){
    if(!L.preview)return;
    if(e.setCanceled)e.setCanceled(true);
    var n=e.npc,s=JSON.parse(String(n.tempdata.get(L.key)));
    s.demo=((s.demo||0)+1)%4;
    s.viewer=e.player.getName();
    enter(n,s,s.demo);
    move(n,s.home);
    n.tempdata.put(L.key,JSON.stringify(s));
    e.player.message(s.demo?"§b拉米亚 · 阶段 "+s.demo:"§7已结束演示");
}
function timer(e){
    if(e.id!==L.timer)return;
    var n=e.npc, raw=n.tempdata.get(L.key);
    if(raw==null || !n.isAlive())return;
    var s=JSON.parse(String(raw)), p=n.getAttackTarget();
    if(L.preview && !s.demo)return;
    if(s.demo)p=n.world.getPlayer(s.viewer);
    if(!p||!p.isAlive()||radial(s,pos(p))>L.radius){
        if(s.stage){
            s.demo=0;enter(n,s,0);move(n,s.home);
            n.tempdata.put(L.key,JSON.stringify(s));
        }
        return;
    }
    var hp=n.getHealth()/n.getMaxHealth();
    var stage=hp<=L.third?3:hp<=L.second?2:1;
    if(!s.demo && stage>s.stage)enter(n,s,stage);
    else if(s.stage&&L.bgm&&!n.tempdata.has(L.key+"_clear"))syncBgm(n,s,s.stage,false);
    finishFrame(n,s);
    if(!s.action){
        // 演示每阶段播放一整轮，右键可提前切换
        if(s.demo && !s.queue.length && s.rounds && !L.debug){
            s.demo=(s.demo+1)%4;
            enter(n,s,s.demo);
            move(n,s.home);
            p.message(s.demo?"§b拉米亚 · 阶段 "+s.demo:"§7演示结束");
            if(!s.demo){n.tempdata.put(L.key,JSON.stringify(s));return;}
        }
        if(!s.queue.length){ground(n,s);refill(s);s.rounds++;}
        s.action=L.debug||s.queue.shift();s.t=0;s.hit={};s.start=pos(n);
        walking(n,inCombo(s.action),s.action==="pause");
    }
    stormTick(n,s);
    if(s.stage===2&&s.waterAge!=null)waterRing(n,s);
    var a=s.action,q=pos(p);
    if(!meleePoses[a])n.setRotation(yaw(pos(n),q));
    lamiaEye=up(q,1.62);
    if(step(n,s,p,q)){
        if(inCombo(a)){
            if(!inCombo(L.debug||s.queue[0]))walking(n,false);
        }else if(!staysAirborne(a))ground(n,s);
        if(!staysAirborne(a)&&!weakKinds[a])tween(n,s,"guard",5);
        s.previous=a;s.action=null;
    }else s.t++;
    if(n.isAlive())n.tempdata.put(L.key,JSON.stringify(s));
}
// 演出只影响场内玩家。字幕要配合空主标题才能在 1.12.2 显示。
function audience(n,s,fn){
    var players=n.world.getAllPlayers();
    for(var i=0;i<players.length;i++){
        var p=players[i];
        if(p.isAlive()&&radial(s,pos(p))<=L.radius)fn(p);
    }
}
function dialogue(n,p,text,yellow,duration){
    var cmd="title "+p.getName()+" ";
    n.executeCommand(cmd+"times 3 "+(duration-8)+" 5");
    n.executeCommand(cmd+"subtitle "+JSON.stringify({text:text,color:yellow?"yellow":"red"}));
    n.executeCommand(cmd+'title {"text":""}');
    p.playSound("minecraft:entity.lightning.thunder",0.8,1);
    p.message((yellow?"§e":"§c")+text);
}
function stageSlow(p){
    try{p.addPotionEffect(2,1,4,false);}catch(ignored){}
}
function ripple(n,center,radius,count){
    for(var i=0;i<count;i++){
        var v=add(center,dir(i*360/count),radius);
        n.world.spawnParticle("reddust",v.x,v.y+0.08,v.z,0.12,0.68,1,1,0);
    }
}
function waterRing(n,s){
    // 空气中原版气泡会立即消失，用分批上升的水色光点和水花保持轮廓。
    var age=s.waterAge++;
    for(var i=0;i<L.waterCount;i++){
        var phase=age+(i*17)%60,cycle=Math.floor(phase/60),u=phase%60/59;
        if(phase%60>age)continue;
        var v=add(s.c,dir((i+cycle*0.37)*360/L.waterCount),orbitRadius());
        v.y+=0.1+u*L.waterHeight;
        n.world.spawnParticle("reddust",v.x,v.y,v.z,0.34,0.84,1,1,0);
        if(phase%5===0)n.world.spawnParticle("splash",v.x,v.y,v.z,0.13,0.16,0.13,0.04,3);
    }
}
function kneel(n,s){
    s.left=0;s.stance="kneel";
    rig(n,"kneel");
}
function entrance(n,s,q,t){
    if(t===0){
        s.entryAngle=yaw(s.c,q)+150;s.trailHead=null;
        n.display.setVisible(1);tween(n,s,"air",4);
    }
    var u=Math.min(1,t/L.entranceTicks),ease=u*u*(3-2*u);
    var point=add(s.c,dir(s.entryAngle+115*ease),orbitRadius()*(1-ease));
    point.y+=(L.orbitHeight+2)*(1-ease)+Math.sin(u*4*Math.PI)*(1-u);
    move(n,point);
    var age=t-L.entranceTicks;
    if(age<0){orbitTrail(n,s,point);return false;}
    if(age===0){
        kneel(n,s);n.display.setVisible(0);
        audience(n,s,function(p){dialogue(n,p,"沉没吧！",true,60);});
    }
    if(age===60)audience(n,s,function(p){dialogue(n,p,"沉没在这片海底！！！",false,60);});
    if(age<14)ripple(n,s.c,0.4+age*0.23,32);
    return age>=119;
}
function surge(n,s,t){
    move(n,s.start);
    if(t===0)tween(n,s,"above",5);
    if(t===10)tween(n,s,"down",7);
    if(t===14){
        s.waterAge=0;
        ripple(n,s.c,orbitRadius(),120);
        n.world.playSoundAt(n.getPos(),"minecraft:entity.generic.splash",1.2,0.7);
        audience(n,s,function(p){
            if(s.demo)return;
            var here=pos(p),v=dir(yaw(s.start,here));
            // 边缘玩家朝场内推，避免震出边界触发脱战。
            if(radial(s,add(here,v,6))>L.radius)v=dir(yaw(here,s.c));
            p.setMotionX(v.x*0.9);p.setMotionZ(v.z*0.9);p.setMotionY(0.45);
        });
    }
    if(t>=14&&t<34){
        var r=(t-13)*1.25;
        ripple(n,s.start,r,64);ripple(n,up(s.start,0.8),r,64);
    }
    if(t===54)audience(n,s,function(p){dialogue(n,p,"拉弥亚...已经回不去了...",false,40);});
    if(!s.demo&&((t<74&&t%10===0)||t===74))audience(n,s,stageSlow);
    return t>=93;
}
function ascend(n,s,q,t){
    var gap=L.stepGap,age=t%gap,index=Math.floor(t/gap);
    if(t===0)s.stepAngle=yaw(s.c,q)+60;
    if(index<3&&age===0){
        s.stepPoint=add(up(s.c,L.pillarHeight*(index+1)/3),dir(s.stepAngle+120*index),L.stepRadius);
        blinkTo(n,s.stepPoint);kneel(n,s);
    }else move(n,s.stepPoint);
    if(index<3&&age<16)ripple(n,s.stepPoint,0.35+age*0.13,32);
    var speech=t-2*gap-40;
    if(speech===0)audience(n,s,function(p){dialogue(n,p,"全部...埋葬！！！",false,40);});
    if(!s.demo&&(speech===0||speech===20))audience(n,s,stageSlow);
    return speech>=39;
}
function step(n,s,p,q){
    var a=s.action,t=s.t;
    if(a==="entrance")return entrance(n,s,q,t);
    if(a==="surge")return surge(n,s,t);
    if(a==="ascend")return ascend(n,s,q,t);
    if(a==="hover"){move(n,s.start);return t>=L.volleyRest-1;}
    if(a==="pillar"||a==="land"){
        if(t===0)tween(n,s,a==="pillar"?"jump":"guard",4);
        var end=a==="pillar"?up(s.c,L.pillarHeight):floorAt(s,s.start);
        if(a==="land" && radial(s,s.start)<L.pillarClearance){
            if(t===0)s.exitYaw=yaw(s.c,q);
            end=add(s.c,dir(s.exitYaw),L.pillarClearance);
            // 先水平离开柱顶，再下降
            var edge=up(end,s.start.y-end.y);
            move(n,t<6?mix(s.start,edge,t/6):mix(edge,end,(t-6)/8));
        }else{
            var h=Math.sin(Math.PI*t/14)*2;
            if(a==="pillar")h+=L.pillarHeight*Math.sin(Math.PI*t/14)*0.45;
            move(n,up(mix(s.start,end,t/14),h));
        }
        return t>=14;
    }
    if(a==="orbit"){
        // 入轨的 10 tick 不计入圈数。每次入轨仅抽一次，以固定角速度飞完整段。
        if(t===0){
            n.display.setVisible(1);
            s.trailHead=null;
            tween(n,s,"air",4);
            s.orbitTurns=L.orbitMin+Math.random()*(L.orbitMax-L.orbitMin);
        }
        var degrees=s.orbitTurns*360;
        var swept=Math.min(degrees,Math.max(0,t-10)*L.orbitDegreesPerTick);
        var angle=yaw(s.c,s.start)+swept;
        var height=L.orbitHeight+L.orbitWave*Math.sin(swept*L.wavesPerTurn*Math.PI/180);
        var ring=add(up(s.c,height),dir(angle),orbitRadius());
        var u=Math.min(1,t/10),point=mix(s.start,ring,u*u*(3-2*u));
        move(n,point);
        orbitTrail(n,s,point);
        if(swept>=degrees&&L.debug==="orbit")n.display.setVisible(0);
        return swept>=degrees;
    }
    if(a==="pause")return t>=6;
    if(flightCounts[a])return flight(n,s,q);
    if(a==="vertical"||a==="diagonal"||a==="sweep"||weakKinds[a])return scythe(n,s,q,p.getRotation());
    return melee(n,s,q,p.getRotation());
}
// 沿瞄准方向穿过目标。贴边时截短延伸段，避免把终点投影到圆边导致偏航。
function throughPoint(s,aim,v){
    var r=add(aim,s.c,-1), h=v.x*v.x+v.z*v.z;
    var length=L.through;
    if(h>0.000001){
        var b=r.x*v.x+r.z*v.z;
        var left=Math.max(0,L.radius*L.radius-r.x*r.x-r.z*r.z);
        length=Math.min(length,(Math.sqrt(b*b+h*left)-b)/h);
    }
    if(v.y<0)length=Math.min(length,Math.max(0,aim.y-s.c.y)/(-v.y));
    return add(aim,v,length);
}
function flightPoint(s,d){
    if(d<s.approach)return mix(s.from,s.aimPoint,d/s.approach);
    var tail=dist(s.aimPoint,s.to);
    return tail>0?mix(s.aimPoint,s.to,Math.min(1,(d-s.approach)/tail)):s.to;
}
// 蓝色的蓄力时间为红色的 60%，起跳和弹道时间不参与缩放。
function chargeTicks(dash,red){
    return Math.round((dash?L.dashWind:L.charge)*(red?1:L.blueRatio));
}
// 面向目标的竖直平面，蓄力时三股粒子收拢，释放时用同色圆环和四道短光。
function chargeFx(n,q,dash,color,age,total){
    var center=up(pos(n),dash?0.95:1.6);
    // 冲刺只在本体周围聚雾、闪亮，不向玩家画线。
    if(dash){
        var spread=0.6-0.36*age/total;
        // 批量 reddust 会把随机速度当作颜色，红冲只随机位置。
        n.world.spawnParticle(color,center.x,center.y,center.z,spread,0.48,spread,color===L.red?0:0.02,age===total?30:9);
        return;
    }
    var side=dir(yaw(center,q)+90),release=age===total;
    var r=release?1.12:1.05-0.88*age/total;
    var count=release?28:3;
    function point(angle,radius){
        return up(add(center,side,Math.cos(angle)*radius),Math.sin(angle)*radius);
    }
    for(var i=0;i<count;i++){
        var angle=i*2*Math.PI/count+(release?0:age*0.42);
        var p=point(angle,r);
        if(!lamiaEye||dist(p,lamiaEye)>0.98)
            n.world.spawnParticle(color,p.x,p.y,p.z,0,0,0,0,1);
        if(release&&i%7===0)line(n,point(angle,0.48),point(angle,1.45),color);
    }
}
// 每一发独立保存命中记录和出手瞬间的目标，飞行中不追踪。
function aimFlight(n,s,q,dash){
    var shot={c:s.c,demo:s.demo,hit:{},age:0};
    shot.from=up(pos(n),dash?0.9:1.6);
    if(dash)shot.trailHead=shot.from;
    shot.aimPoint=up(dash?floorAt(s,q):q,0.9);
    shot.approach=dist(shot.from,shot.aimPoint);
    shot.heading=yaw(shot.from,q);
    var v=dir(shot.heading);
    if(!dash&&shot.approach>0.00001)
        v=mix({x:0,y:0,z:0},add(shot.aimPoint,shot.from,-1),1/shot.approach);
    shot.to=throughPoint(s,shot.aimPoint,v);
    shot.speed=dash?L.dashSpeed:L.spearSpeed;
    shot.frames=Math.max(1,Math.ceil((shot.approach+dist(shot.aimPoint,shot.to))/shot.speed));
    return shot;
}
var flightCounts={red:1,red2:2,red3:3,blue:1,blue2:2,volley:5,dash:1,redDash:1,airDash:1,airRedDash:1};
function flight(n,s,q){
    var a=s.action,t=s.t,air=a==="airDash"||a==="airRedDash";
    var dash=air||a==="dash"||a==="redDash",volley=a==="volley";
    var red=a.indexOf("red")===0||a==="airRedDash"||volley,color=red?L.red:L.blue;
    var count=flightCounts[a];
    var jump=dash||volley?0:L.jumpPause+L.jumpTicks;
    var charge=air?L.airDashWind*(red?2:1):chargeTicks(dash,red),wind=jump+charge;
    if(air&&t===wind)n.display.setVisible(0);
    var base=floorAt(s,s.start);
    if(t===0){
        s.shots=[];s.doneAt=null;
        tween(n,s,air?"rush":dash?"coil":volley?"throwA":"brace",dash?7:5);
    }
    if(volley)move(n,s.previous==="ascend"?s.start:up(s.c,L.pillarHeight));
    else if(!dash){
        if(t<L.jumpPause){move(n,base);return false;}
        if(t===L.jumpPause){
            s.jumpEnd=bound(s,add(base,dir(yaw(base,q)),-L.jumpBack),landingRadius());
            tween(n,s,"jump",5);
        }
        var rise=Math.sin(Math.min(1,(t-L.jumpPause)/L.jumpTicks)*Math.PI/2);
        base=mix(base,s.jumpEnd,rise);
        if(s.doneAt==null)move(n,up(base,3*rise));
    }
    if(t<jump)return false;
    if(t===jump&&!dash&&!volley)tween(n,s,"throwA",5);
    if(t<=wind)chargeFx(n,q,dash,color,t-jump,charge);
    // 所有连投共享一次蓄力，每枪出手时重新瞄准。
    var f=t-wind,last=(count-1)*L.volleyGap;
    if(!air&&f===(volley?-2:-4))tween(n,s,dash?"rush":"throwB",dash?5:7);
    if(count>1&&f>=0&&f<last){
        if(f%L.volleyGap===2)tween(n,s,"throwA",7);
        if(f%L.volleyGap===L.volleyGap-2)tween(n,s,"throwB",7);
    }
    if(f>=0&&f<=last&&f%L.volleyGap===0)
        s.shots.push(aimFlight(n,s,q,dash));
    for(var i=s.shots.length-1;i>=0;i--){
        var shot=s.shots[i];
        advanceFlight(n,shot,dash,red,color);
        if(++shot.age>=shot.frames)s.shots.splice(i,1);
    }
    if(f<last||s.shots.length)return false;
    if(s.doneAt==null)s.doneAt=t;
    var recovery=t-s.doneAt;
    if(!dash&&!volley)move(n,mix(up(base,3),base,recovery/7));
    return recovery>=(dash?L.dashRecovery:volley?2:7);
}
function advanceFlight(n,s,dash,red,color){
    var f=s.age;
    var start=f*s.speed, end=start+s.speed;
    var a0=flightPoint(s,start), b=flightPoint(s,end);
    if(dash)n.setRotation(s.heading);
    if(dash){
        // 同一个 tick 内穿过俯冲落点时，分开判定俯冲段和地面段。
        if(start<s.approach && end>s.approach){
            hit(n,s,a0,s.aimPoint,1.25,"dash",red);
            orbitTrail(n,s,up(s.aimPoint,-0.9));
            a0=s.aimPoint;
        }
        move(n,up(b,-0.9));
        orbitTrail(n,s,up(b,-0.9));
    }else{
        line(n,a0,b,color);
        var side=dir(yaw(a0,b)+90);
        var axis=add(b,a0,-1), inv=1/Math.max(0.01,dist(a0,b));
        var neck=add(b,axis,-0.48*inv);
        line(n,b,add(b,axis,-1.8*inv),color);
        line(n,b,add(neck,side,0.24),color);
        line(n,b,add(neck,side,-0.24),color);
    }
    hit(n,s,a0,b,dash?1.25:0.85,dash?"dash":"spear",red);
}
// 雾团标记起刀点。刃心轨迹只用于定位刀身和判定，不绘制路径。
function bladePoint(s,u){
    var d=L.blade, extra=s.stage===3?L.bladeExtra:0;
    var forward=dir(s.view),side=dir(s.view+90);
    var x,y,z;
    if(s.kind==="sweep"){
        // 从侧前方切入，经过锁定点后继续向另一侧扫出。
        var k=(u-0.62)/0.62;
        // 三阶段只延伸扫过锁定点之后的部分，避免整条弧线向后偏移。
        x=s.hand*(k*3.1+extra*Math.max(0,(u-0.62)/0.38));
        z=d*k*k;
        y=0.36;
    }else{
        var diagonal=s.kind==="diagonal";
        // 竖劈和斜劈先穿过锁定位置，再沿同一水平朝向延伸，避免斜劈落点偏离。
        var length=Math.sqrt(d*d+(diagonal?2.55*2.55:0));
        var kFall=u*(1+extra/length);
        x=diagonal?s.hand*2.55*(1-kFall):0;
        z=d*(1-kFall);
        y=(diagonal?2.1:2.45)*Math.max(0,1-kFall*kFall);
    }
    return add(add(up(s.target,y),forward,z),side,x);
}
// 单把长柄刀，刃心为局部坐标原点，向后 3.55 格、向前 1.05 格。
function bladePose(s,u){
    var b=bladePoint(s,u);
    var side=dir(s.view+90),v=dir(s.view);
    var sweep=s.kind==="sweep";
    var lean=sweep?-1.45:s.kind==="diagonal"?0.87:0.47;
    var tilt=sweep?u*2.35:u*2.55;
    var face=up(add({x:0,y:0,z:0},side,s.hand*Math.sin(lean)),Math.cos(lean));
    var axis=add(add({x:0,y:0,z:0},face,Math.cos(tilt)),v,-Math.sin(tilt));
    var normal=up(add({x:0,y:0,z:0},side,s.hand*Math.cos(lean)),-Math.sin(lean));
    return function(h,w){return add(add(b,axis,h*L.bladeScale),normal,w*L.bladeScale);};
}
function bladeDot(n,p){
    if(!lamiaEye||dist(p,lamiaEye)>=0.98)purpleDot(n,p);
}
function bladeEdge(pt,t,side){
    return pt(-0.62+1.67*t,0.43*t*t+side*0.22*Math.sin(Math.PI*t));
}
function drawBlade(n,pt){
    function stroke(h,w,j,z){line(n,pt(h,w),pt(j,z),"purple",5);}
    stroke(-3.55,0,-0.58,0);
    stroke(-3.55,0,-3.03,0.16);
    stroke(-3.03,0.16,-3.15,0);
    stroke(-0.82,-0.17,-0.82,0.17);
    // 弧形刃背、内刃和镂空分叉，朝刀尖收拢
    for(var i=0;i<=15;i++){
        bladeDot(n,bladeEdge(pt,i/15,-1));
        bladeDot(n,bladeEdge(pt,i/15,1));
    }
    stroke(-0.65,0,-0.21,-0.34);
    stroke(-0.21,-0.34,0.14,-0.43);
}
// 两个游戏 tick 内做空间补点。刀尖或尾尖移动越远，补点越密。
// 中间姿态只采样部分刃面和刀杆，避免叠成多把完整武器。
function drawBladeSweep(n,s,from,to){
    var first=bladePose(s,from),end=bladePose(s,to);
    var span=Math.max(dist(first(1.05,0.43),end(1.05,0.43)),
                      dist(first(-3.55,0),end(-3.55,0)));
    var count=Math.min(24,Math.max(3,Math.ceil(span/L.bladeSpacing)));
    if(from===0)drawBlade(n,first);
    for(var i=1;i<count;i++){
        var pt=bladePose(s,from+(to-from)*i/count);
        var phase=(i*0.618)%1;
        for(var j=0;j<4;j++){
            var t=(j+phase)/4;
            bladeDot(n,bladeEdge(pt,t,i%2?1:-1));
            bladeDot(n,pt(-3.55+2.93*t,0));
        }
    }
    drawBlade(n,end);
}
// 与 drawBlade 共用局部坐标。沿刃根、刃心、刀尖扫过的线段判定，不把长柄当刀刃。
function bladeDamage(n,s,from,to,finalFrame){
    var p=s.target;
    var range=Math.ceil(Math.sqrt(L.blade*L.blade+3.1*3.1+2.45*2.45)
        +L.bladeExtra+1.2*L.bladeScale+Math.max(L.bladeRadius,L.impactRadius)+2);
    var nearby=n.world.getNearbyEntities(p.x,p.y,p.z,range,1);
    if(!nearby.length)return;
    function samples(u){
        var pt=bladePose(s,u);
        return [pt(-0.62,0),pt(0,0),pt(1.05,0.43)];
    }
    var steps=Math.ceil((to-from)*24),prev=samples(from);
    for(var i=1;i<=steps;i++){
        var cur=samples(from+(to-from)*i/steps);
        for(var j=0;j<cur.length;j++)hit(n,s,prev[j],cur[j],L.bladeRadius,"scythe",false,nearby);
        prev=cur;
    }
    if(finalFrame){
        var end=bladePoint(s,1);
        hit(n,s,end,end,L.impactRadius,"scythe",false,nearby);
    }
}
var weakKinds={weakV:"vertical",weakD:"diagonal"};
function scythe(n,s,q,view){
    var a=s.action,t=s.t,weak=weakKinds[a];
    if(t===0){
        tween(n,s,weak?"weak":"call",weak?5:7);
        s.kind=weak||a;
        if(!weak)blink(n,s,q,view+(s.kind==="sweep"?180:0),4);
        s.anchor=pos(n);s.target=up(q,0.9);s.view=view;
        // 斜劈从本体的另一侧入场，避免遮挡。横扫只生成一把。
        s.hand=dot(add(s.anchor,q,-1),dir(view+90))>0?-1:1;
    }
    move(n,s.anchor);
    var f=t-L.warning;
    if(!weak&&f===-2)tween(n,s,"cast",7);
    var path=L.scytheProgress,frames=path.length-1;
    // t=0 出雾，20、21 挥刀，22～33 收招，下一次预警最早在 t=34。
    if(f>=frames){
        if(f===frames&&!weak)tween(n,s,"guard",5);
        return f>=frames+L.bladeRest-1;
    }
    if(f<0){
        if(t%2===0){
            var fog=bladePoint(s,0),r=0.55-0.32*t/L.warning;
            purpleFog(n,fog,r*1.5,r*1.2,14);
        }
        return false;
    }
    var from=path[f],to=path[f+1];
    bladeDamage(n,s,from,to,f===frames-1);
    drawBladeSweep(n,s,from,to);
    return false;
}
function melee(n,s,q,view){
    var t=s.t,a=s.action,spin=a==="spin",rev=a==="reverse";
    var reach=L.reach+(s.stage===3?1:0),f=t-L.slashWind[s.stage][a];
    var frames=spin?10:5;
    if(t===0){
        // 连刀不重置穿身落点。二阶段冲刺接上挑时强制瞬移近身。
        var opener=!inCombo(s.previous);
        if(opener && (a==="lift"||s.previous==="vertical"||s.previous==="sweep"||dist(pos(n),q)>reach+0.4)){
            blink(n,s,q,view,2.4);
        }
        tween(n,s,meleePoses[a][0],5);
    }
    // 穿身刀在挥刀当刻锁向，其他刀保留原锁向时间。
    var lunge=a==="cut"||rev;
    if(f<=(lunge?0:-3))s.aim=yaw(pos(n),q);
    n.setRotation(s.aim);
    if(f<0)return false;
    var c=up(pos(n),0.9),prev=c;
    if(lunge){
        // 按锁定方向穿身。只在挥刀期间施加水平动量，不追踪侧闪。
        var here=pos(n),v=dir(s.aim);
        if(f===0){
            s.lungeStart=here;
            s.lungeLen=Math.min(L.slashMax,Math.max(0,dot(add(q,here,-1),v))+L.slashThrough);
        }
        if(f>0&&f<=4){
            prev=s.lungePrev;
            if(dist(prev,c)>0.05)orbitTrail(n,{trailHead:prev},here);
        }
        if(f<4){
            s.lungePrev=c;
            var progress=1-Math.pow(1-(f+1)/4,1.5);
            var next=bound(s,add(s.lungeStart,v,s.lungeLen*progress));
            var delta=add(next,here,-1),scale=Math.min(1,3/Math.max(0.001,dist(floorAt(s,next),floorAt(s,here))));
            n.setMotionX(delta.x*scale);n.setMotionZ(delta.z*scale);
        }else if(f===4){
            n.setMotionX(0);n.setMotionZ(0);
            if(radial(s,here)>L.radius)move(n,bound(s,here));
        }
    }
    if(f===0)tween(n,s,meleePoses[a][1],spin?5:7);
    if(f<frames){
        var k=(1-Math.cos(Math.PI*(f+1)/frames))/2;
        n.setRotation(s.aim+(spin?360*k:0));
        var active=lunge?4:3;
        if(!spin&&(f<1||f>active))return false;
        // 挥刀中段扫过前方。按动画进度细分角度，避免高速回旋时漏判。
        for(var i=0;i<4;i++){
            var u=spin?(f+i/4)/frames:(f-1+i/4)/active;
            var angle=s.aim+(spin?180*(1-Math.cos(Math.PI*u)):(rev?-1:1)*(u-0.5)*(a==="lift"?30:110));
            var origin=mix(prev,c,i/3);
            var end=up(add(origin,dir(angle),reach),spin?0:(u-0.5)*(a==="down"?-2:2));
            hit(n,s,origin,end,0.95,spin?"spin":"slash",true);
        }
    }
    // 收刀到下一招开始共 6 tick，三阶段穿身连段的额外停顿也保持慢走。
    if(f===frames){
        n.ai.setWalkingSpeed(L.recoverySpeed);
        tween(n,s,"guard",7);
    }
    return f>=frames+5;
}
