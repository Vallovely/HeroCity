var x=-253,y=75,z=-866;
var d= new Date().getDate();
function interact(e){
    var npc=e.npc;
    var p=e.player;
    if(npc.getStoreddata().get(p.getName())==d){
        npc.say("今天你已经够勤奋了哦，明天再来吧！");
        return;
    }else{
        npc.getStoreddata().put(p.getName(),d);
        npc.say("今天也是勤劳的一天哦！");
        p.setPosition(x,y,z)
    }   
}

    