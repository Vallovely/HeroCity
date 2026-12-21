function particleLine(world, x1, y1, z1, x2, y2, z2, resolution, delay, particle, count, dx, dy, dz, dv, Sound){
    var Thread = Java.type("java.lang.Thread");
    var thisThread = Java.extend(
        Thread,
        {run:function(){
            var Dx = x1-x2;
            var Dy = y1-y2;
            var Dz = z1-z2;
            var d = Math.pow(Dx*Dx+Dy*Dy+Dz*Dz,0.5);
            var total = Math.round(d*resolution)
            for(var i=0;i<total;i++){
                var progress = i/total;
                var x = x1+(x2-x1)*progress;
                var y = y1+(y2-y1)*progress;
                var z = z1+(z2-z1)*progress;
                world.spawnParticle(particle, x, y, z, dx, dy, dz, dv, count);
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
    **/
}
function init(e){
    var npc = e.npc;
    var player = npc.getWorld().getNearbyEntities(npc.getPos(),8,1);
    var Thread = Java.type("java.lang.Thread");
    var test = Java.extend(
        Thread,
        {run:
            function(){
                for(var i=0;i<player.length;i++){
                   particleLine(npc.getWorld(), npc.x, npc.y+1, npc.z, player[i].x, player[i].y+1, player[i].z, 3, 10, 'flame', 4, 0, 0, 0, '');
                   Thread.sleep(400);
                }
            }   
        }
    );
    var t = new test();
    t.start()
}
