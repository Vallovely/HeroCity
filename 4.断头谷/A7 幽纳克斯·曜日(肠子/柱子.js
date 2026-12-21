//西南柱 -2800.5,86,-3188.5
function init(e){
e.npc.setPosition(-2800.5,86,-3188.5)
e.npc.getWorld().setBlock(-2801,86,-3189,'minecraft:log',1)
e.npc.getWorld().setBlock(-2801,87,-3189,'minecraft:log',1)
}
function died(e){
e.npc.getWorld().setBlock(-2801,86,-3189,'minecraft:air',0)
e.npc.getWorld().setBlock(-2801,87,-3189,'minecraft:air',0)
}
//西北柱 -2800.5,86,-3200.5
function init(e){
e.npc.setPosition(-2800.5,86,-3200.5)
e.npc.getWorld().setBlock(-2801,85,-3201,'minecraft:log',1)
e.npc.getWorld().setBlock(-2801,86,-3201,'minecraft:log',1)
e.npc.getWorld().setBlock(-2801,87,-3201,'minecraft:log',1)
}
function died(e){
e.npc.getWorld().setBlock(-2801,85,-3201,'minecraft:air',0)
e.npc.getWorld().setBlock(-2801,86,-3201,'minecraft:air',0)
e.npc.getWorld().setBlock(-2801,87,-3201,'minecraft:air',0)
}
//东南柱 -2790.5,86,-3188.5
function init(e){
e.npc.setPosition(-2790.5,86,-3188.5)
e.npc.getWorld().setBlock(-2791,86,-3189,'minecraft:log',1)
}
function died(e){
e.npc.getWorld().setBlock(-2791,86,-3189,'minecraft:air',0)
}
//东北柱 -2790.5,86,-3200.5
function init(e){
e.npc.setPosition(-2790.5,86,-3200.5)
e.npc.getWorld().setBlock(-2791,85,-3201,'minecraft:log',1)
e.npc.getWorld().setBlock(-2791,86,-3201,'minecraft:log',1)
}
function died(e){
e.npc.getWorld().setBlock(-2791,85,-3201,'minecraft:air',0)
e.npc.getWorld().setBlock(-2791,86,-3201,'minecraft:air',0)
}
