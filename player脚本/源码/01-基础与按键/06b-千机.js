//千机
function interact(e){
    var ms = Date.now();
    var label = e.player.tempdata.get("上次弹反时间");

    if(!label || label == "real" || (ms - label) >= 1200){
        e.player.tempdata.put("上次弹反时间", ms);

    }
}
function keyPressed(e){
var p = e.player
if( e.key == 45 ){
    var mss = Date.now();
    var labels = e.player.tempdata.get("上次冲刺时间");
    if(!labels || labels == "real" || (mss - labels) >= 1200){//冷却，单位毫秒
        e.player.tempdata.put("上次冲刺时间", mss);
        var vec1=looking_E_Vector(p)
        var scale=Math.sqrt(vec1[0]*vec1[0]+vec1[2]*vec1[2])
        var vec2=[vec1[0]/scale,vec1[2]/scale]
        var d=1.5//与距离正相关
        p.setMotionX(vec2[0]*d)
        p.setMotionZ(vec2[1]*d)
    }
  }
}
function looking_E_Vector(player){
    var coordinate=player.getMCEntity().func_70676_i(1);
    var x = coordinate.field_72450_a;
    var y = coordinate.field_72448_b;
    var z = coordinate.field_72449_c;
    return [x,y,z];
}
