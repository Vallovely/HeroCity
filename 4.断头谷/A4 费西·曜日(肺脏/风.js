/*狂怒风暴*/
function collide(e){
    var npc =  e.npc;
    var entity = e.entity;
    if(entity.type==1){//1为玩家 2为npc
        entity.setPosition(entity.x,entity.y+1,entity.z)
    }
}
function collide(e){
    var npc =  e.npc;
    var entity = e.entity;
    if(entity.type==1){//1为玩家 2为npc
        entity.setMotionY(1)
    }
}
