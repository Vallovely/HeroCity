function init(e){
    e.npc.timers.forceStart(1,0,true);
}
function timer(e){
    if(e.id==1){
        var npc = e.npc;
        var entity = npc.world.getAllEntities(2);
        for(var i in entity){
            if(entity[i].getName()=="Test npc"){
                var pos = indexTransfer(npc.getX(),npc.getY(),npc.getZ(),npc.getRotation(),0,1.88,0);
                entity[i].setPosition(pos[0],pos[1],pos[2]);
                entity[i].setRotation(npc.getRotation()%360);
                entity[i].updateClient()
            }
        }
    }
}
function indexTransfer(x0,y0,z0,rotation,x,y,z){
    var theta = rotation*Math.PI/180;
    var x1 = x0 + (x)*Math.cos(theta) - (z)*Math.sin(theta);
    var y1 = y0 + y;
    var z1 = z0 + (x)*Math.sin(theta) + (z)*Math.cos(theta);
    return [x1,y1,z1];
}
