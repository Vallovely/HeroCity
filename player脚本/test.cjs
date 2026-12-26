const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const clock = require("../.agents/skills/cnpc-1122/scripts/clock.cjs");
const noop = () => {};
const pos = {getX:()=>0, getY:()=>0, getZ:()=>0};
const data = new Map();
data.put = data.set;
data.remove = data.delete;
const name = text => ({contains:s=>text.includes(s), equals:s=>text===s, toString:()=>text});
const item = {name:"bow", isEmpty:()=>false, getDisplayName:()=>name(item.displayName),
    displayName:"弓", getLore:()=>[name("耐久度: 0/100")]};
let sneak = true, hits = 0, removed = 0, flames = 0, food = 8, sat = 1;
const target = {...pos, getName:()=>"dummy", damage:n=>hits+=n, addPotionEffect:noop,
    getUUID:()=>({hashCode:()=>1001}), getMCEntity:()=>({func_70097_a:noop})};
const world = {getName:()=>"test", getTotalTime:()=>200, getNearbyEntities:()=>[target],
    spawnParticle:type=>{if (type==="flame") flames++}};
target.world = world;
const fields = {
    foodStats:{get:()=>mc}, foodLevel:{getInt:()=>food,setInt:(_,n)=>food=n},
    foodSaturationLevel:{getFloat:()=>sat,setFloat:(_,n)=>sat=n}
};
const mc = {getClass:()=>({getDeclaredField:k=>({setAccessible:noop,...fields[k]})}),
    func_70676_i:()=>({field_72450_a:1,field_72448_b:0,field_72449_c:0})};
const player = {...pos, world, getWorld:()=>world, getName:()=>"tester", getMCEntity:()=>mc,
    getHealth:()=>5, getMaxHealth:()=>10, getHunger:()=>20, getArmor:()=>({displayName:name("")}),
    getTempdata:()=>data,tempdata:data,mainhandItem:item,getMainhandItem:()=>item,
    message:noop,playSound:noop,isSneaking:()=>sneak,getPos:()=>pos,getRotation:()=>-90,
    getUUID:()=>"tester",getOffhandItem:()=>({isEmpty:()=>false,getDisplayName:()=>"拉弥亚的摇篮",
        copy:()=>({getNbt:()=>({setDouble:noop})})}),
    dropItem:()=>({setMotionX:noop,setMotionY:noop,setMotionZ:noop,setPickupDelay:noop,
        isAlive:()=>true,getPos:()=>pos,despawn:()=>removed++})};
const e = {player,API:{executeCommand:noop},setCanceled:v=>e.canceled=v};
const sim = clock(id=>{
    for (const page of [props,combat]) page.timer({...e,id});
});
player.getTimers = () => sim.timers;
player.timers = sim.timers;
class Time extends Date {
    static now() {return 100000 + sim.now*50;}
    constructor() {super(Time.now());}
}
function load(file) {
    const ctx = vm.createContext({Date:Time,java:{lang:{Object:{}}},Java:{type:()=>class {}}});
    vm.runInContext(fs.readFileSync(path.join(__dirname,file),"utf8"),ctx);
    return ctx;
}
const base = load("01-基础与按键.js");
const props = load("02-交互道具.js");
const combat = load("03-战斗装备.js");
base.interact(e);
assert.equal(e.canceled,true);
assert.equal(data.get("上次弹反时间"),Time.now());
item.displayName = "§E§L◇§5枭首砍刀§e§l◇";
e.damage = 100;
combat.damagedEntity(e);
assert.equal(e.damage,180);

item.displayName = "契约法杖";
combat.interact(e);
sim.advance(1);
assert.equal(data.get("契约法杖蓄力"),1);
sneak = false;
sim.advance(1);
assert(!sim.timers.has(11) && !data.has("契约法杖蓄力"));
assert.equal(hits,0);
sim.advance(1);
assert.equal(hits,50);
item.displayName = "§E§L◇§6灰烬使者§e§l◇";
for (let i=0;i<10;i++) combat.tick(e);
combat.interact(e);
sim.advance(39);
assert.equal(flames,39);
sim.advance(1);
assert.equal(flames,40);
assert(!sim.timers.has(1001 | 0x80000000));
assert(sim.timers.has(1001));
assert.equal(hits,150);
sim.advance(237);
assert.equal(removed,0);
sim.advance(1);
assert.equal(removed,1);
assert.equal(hits,700);
assert(!sim.timers.has(1001) && !data.has("lamia_trackers"));

item.displayName = "§e§l◇§b无限香蕉§e§l◇§f";
props.interact(e);
sim.advance(5);
props.died(e);
assert(!sim.timers.has(1002) && !data.has("无限香蕉_进食中"));
props.interact(e);
sim.advance(23);
assert.equal(food,8);
sim.advance(1);
assert.deepEqual([food,sat],[14,7]);
assert(!sim.timers.has(1002));
console.log("玩家事件、伤害、并行计时与中断清理通过");
