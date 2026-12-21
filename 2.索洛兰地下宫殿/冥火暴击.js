var js = 0;
var js2 = 0;
var s;
var maxcd=27 //最大间隔cd30秒
var mincd=20 //最大间隔cd15秒
var player;
//冥火暴击
var ptime=10;//玩家受到药水效果时间
function init(event){
js2=0
js=0
event.npc.ai.setRetaliateType(0)
event.npc.getTimers().stop(224)
}
function tick(event) {
    js2+=0.5;
    var a=Math.round(Math.random() * (maxcd-mincd+1)) + mincd
    if (a <= js2  && event.npc.getHealth() > 0 && event.npc.ai.getRetaliateType() == 0 && event.npc.getTimers().has(224)==false) {
        if (event.npc.getAttackTarget() != null) {
             event.npc.getTimers().forceStart(224, 0, true);
             js2 = 0;
        }
        js2 = 0;
    }
}

function timer(event) {
    if (event.id == 224) {
        js++;
        if (js < 40) {
            event.npc.job.setIsAnimated(true)
            event.npc.job.setAnimationSpeed(4)
            event.npc.job.getPart(1).setRotation(103,147,149)
            event.npc.job.getPart(7).setRotation(192,162,134)
            event.npc.updateClient();
            event.npc.ai.setWalkingSpeed(0);
        }
        
        if (js < 50) {
            event.npc.getWorld().spawnParticle('happyVillager',  event.npc.x,  event.npc.y,  event.npc.z, 0.4, 0.4, 0.4, 0.25, 15);
        }

        if (js == 50) {
            event.npc.world.playSoundAt(event.npc.getPos(), 'minecraft:block.enchantment_table.use', 1, 1);
            event.npc.say("冥界之火!");
            event.npc.job.setIsAnimated(false)
            event.npc.job.getPart(1).setRotation(103,147,149)
            event.npc.job.getPart(7).setRotation(103,147,149)
              event.npc.job.getPart(8).setRotation(65,180,180)
              event.npc.job.getPart(2).setRotation(65,180,180)
            event.npc.updateClient();
                event.npc.ai.setWalkingSpeed(2);
            player = event.npc.getAttackTarget();
            if (player != null) {
                var item = event.npc.world.createItem("minecraft:skull", 1, 0);
                s = event.npc.shootItem(player.x, player.y + 5, player.z, item, 0);
                s.enableEvents();
            }
        }

        if (js <= 200) {
            if (player != null && s != null) {
                s.setMotionX((player.x - s.getX()) / 6);
                s.setMotionY((player.y + 1 - s.getY()) / 6);
                s.setMotionZ((player.z - s.getZ()) / 6);
                event.npc.getWorld().spawnParticle('happyVillager', s.x, s.y, s.z, 0.1, 0, 0.1, 0.25, 10);
                event.npc.getWorld().spawnParticle('endRod', s.x, s.y, s.z, 0, 0, 0, 0.001, 1);
                    var d=s.getPos().distanceTo(player.getPos())
                    if(d<=1.1){
                        event.npc.getWorld().spawnParticle('happyVillager',player.x, player.y+1, player.z, 0.3, 0.3, 0.3, 0.001, 50);
event.npc.getWorld().spawnParticle('totem',player.x, player.y+1, player.z, 0.4, 0.4, 0.4, 0.00001, 50);
                player.getTempdata().put('大帝的诅咒',1)
                player.addPotionEffect(2, ptime, 3, false)
                player.addPotionEffect(4, ptime, 3, false)                      
                        s.despawn()
                        js = 0;
                        js2 = 0;
                        event.npc.ai.setWalkingSpeed(4);
                        event.npc.timers.stop(224);
                    }
            }
        }
        if (js > 200) {
            js = 0;
            js2 = 0;
            event.npc.job.setIsAnimated(true)
            event.npc.job.setAnimationSpeed(2)
            event.npc.job.getPart(7).setRotation(180,180,180)
            event.npc.job.getPart(1).setRotation(154,180,180)
            event.npc.ai.setWalkingSpeed(4);
            if(s!=null){
            s.despawn()
            }
            event.npc.timers.stop(224);
            // 结束
        }
        
    }
}

function projectileImpact(event){
if(event.type==0){
var pl=event.target
if(pl!=null){
if(event.target!=null && event.target.type==5){
event.target.getEntity().getTempdata().put('大帝的诅咒',1)
event.target.addPotionEffect(2, ptime, 3, false)
event.target.addPotionEffect(4, ptime, 3, false)
}
	}
}
}