var range=30,sheet=4,lastName='金矿石',newName='金矿石'
var timer=
function died(e){
    var nearNpc=e.npc.getWorld().getNearbyEntities(e.npc.x, e.npc.y, e.npc.z, range, 0)
	for(var i=0;i<nearNpc.length;i++){
		if(nearNpc[i].getName()==lastName){
			nearNpc[i].getTempdata().put('clear',1)
			nearNpc[i].despawn()
			e.npc.getWorld().spawnClone(nearNpc[i].x, nearNpc[i].y, nearNpc[i].z, sheet, newName);
		}
	}
}
function tick(e){
	
}
