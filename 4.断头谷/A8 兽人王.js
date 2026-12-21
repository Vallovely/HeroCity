/*兽人王*/ 
var timer=0
function init(e){
    timer=0
}
function tick(e){
    if(!e.npc.isAlive()){
        return;
    }
    if(timer==72){
        e.npc.say('铸币zsl，我要放技能了！！！！')
        e.npc.ai.setWalkingSpeed(0)
        e.npc.world.tempdata.put("兽人王技能准备", 1)
    }
    if(timer==80){
        var player = e.npc.world.getNearbyEntities(e.npc.pos,12,1)
        e.npc.getWorld().spawnParticle('largeexplode', e.npc.x, e.npc.y, e.npc.z, 12, 5, 12, 0.10, 200);
        e.npc.world.playSoundAt(e.npc.getPos(), 'minecraft:entity.generic.explode', 1, 1);
        if(player.length>0){
            for(var a in player){
                if(player[a].tempdata.get("保护状态" )){
                    player[a].tempdata.put("保护状态", 0)
                }else{
                    player[a].damage(150)
                }
            }
        }
        e.npc.ai.setWalkingSpeed(5)
        e.npc.world.tempdata.put("兽人王技能结束", 1)
        timer=0;
    }
    timer++;
}
/*怀斯曼*/
var i = 0
function tick(e){
    var player = e.npc.world.getNearbyEntities(e.npc.pos,5,1)
    if(e.npc.world.tempdata.get("兽人王技能结束")){
        e.npc.world.tempdata.put("兽人王技能准备", 0)
        e.npc.world.tempdata.put("兽人王技能结束", 0)
    }
    if(e.npc.world.tempdata.get("兽人王技能准备")){
        if( player.length > 0 ){
            for(var a in player){
                player[a].tempdata.put("保护状态", 1)
            }
        }
        ball(e.npc,"witchMagic",2.5,30)
    }
}

function ball(npc,particle,radius,particleCount){
//particleCount 球体上的粒子数量（每层纬度）
//radius 球体的半径
  
  var npcX = npc.getX();
  var npcY = npc.getY();
  var npcZ = npc.getZ();
  
  // 生成球体的粒子
  for (var lat = 0; lat < particleCount; lat++) {
    for (var lon = 0; lon < particleCount; lon++) {
      // 球坐标系中的角度
      var theta = (lon / particleCount) * Math.PI * 2; // 经度，绕z轴旋转的角度
      var phi = (lat / particleCount) * Math.PI; // 纬度，从z轴向下的角度

      // 转换为笛卡尔坐标系
      var offsetX = radius * Math.sin(phi) * Math.cos(theta);
      var offsetY = radius * Math.cos(phi);
      var offsetZ = radius * Math.sin(phi) * Math.sin(theta);
      
      npc.world.spawnParticle(particle, npcX + offsetX, npcY + offsetY, npcZ + offsetZ, 0.0, 0, 0.0, 0.05, 0);
    }
  }
  
} 