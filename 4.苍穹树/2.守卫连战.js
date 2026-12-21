var wave=0;
var timer=0;
var isClear=true;
function tick(e){
    var w=e.npc.world
    timer++;
    if(场上无怪物||timer>=40){
        isClear=true;
    }
    if(!isClear){
        return;
    }
    switch(wave){
        case 0:
            w.spawnClone()
            break;
        case 1:
            break;
        case 2:
            break;
        case 3:
            break;
        case 4:
            break;
        case 5:
            break;
        case 6:
            break;
        case 7:
            break;
        case 8:
            break;
        case 9:
            break;
        case 10:
            break;
        case 11:
            break;
        case 12:
            break;
    }
    wave++;
    isClear=false;
    timer=0;
    e.npc.setName('Wave:'+wave+'剩余血量'+);
}