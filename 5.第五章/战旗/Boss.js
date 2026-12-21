// 中心填地板方块坐标，旗位填 NPC 脚下坐标。将 null 换成 [x, y, z]。
var CENTER = null
var RANGE = 24
var TAB = 4
var FLAGS = [
    {name: "血旗", pos: null},
    {name: "守旗", pos: null},
    {name: "攻旗", pos: null}
]
var TIMEOUT = 7401
var CHECK = 7402
var RESET = 7403
var SAVE = "banner.backup"

function init(e) { resetFight(e.npc) }
function died(e) { resetFight(e.npc) }

// 留一秒给 Boss 换目标。
function targetLost(e) {
    e.npc.timers.forceStart(RESET, 20, false)
}

function tick(e) {
    var n = e.npc
    if (!CENTER || !n.getAttackTarget()) return
    var hp = n.getHealth() / n.getMaxHealth()
    if (hp <= 0 || hp > 0.7) return
    var data = n.getStoreddata()
    if (!data.has(SAVE)) {
        var t = n.getTempdata()
        if (!t.has("slam.start")) {
            t.put("slam.start", JSON.stringify([n.getX(), n.getY(), n.getZ()]))
            t.put("slam.tick", 0)
            n.timers.forceStart(SLAM, 1, true)
        }
        return
    }
    if (hp <= 0.4 && !n.getTempdata().has("banner.used")) spawnFlags(n)
}

var SLAM = 7404
var HEIGHT = 4.5

function stopSlam(n) {
    n.timers.stop(SLAM)
    n.getTempdata().remove("slam.start")
    n.getTempdata().remove("slam.tick")
}

function slamStep(n) {
    var t = n.getTempdata()
    if (!t.has("slam.start")) return
    var start = JSON.parse(String(t.get("slam.start")))
    var k = Number(t.get("slam.tick")) + 1
    t.put("slam.tick", k)
    var x = CENTER[0] + 0.5, y = CENTER[1] + 1, z = CENTER[2] + 0.5
    var w = n.world

    // 2 秒蓄力，鼓点逐渐加快。红圈标出碎裂边界。
    if (k == 1 || k == 19 || k == 31 || k == 38)
        w.playSoundAt(n.getPos(), "minecraft:block.anvil.land", 1, 0.5 + k / 80)
    if (k % 4 == 0 && k < 80) {
        for (var i = 0; i < 36; i++) {
            var a = i * Math.PI / 18
            w.spawnParticle("reddust", x + 3*Math.cos(a), y + 0.1, z + 3*Math.sin(a), 0, 0, 0, 0, 1)
        }
    }

    // 20 tick 跃到中心上方，停 15 tick，最后 5 tick 加速下砸。
    var u = Math.max(0, Math.min(1, (k - 40) / 20))
    var drop = Math.max(0, (k - 75) / 5)
    var px = start[0] + (x - start[0]) * u
    var pz = start[2] + (z - start[2]) * u
    var py = start[1] + (y - start[1]) * u + HEIGHT * (u * (2 - u) - drop * drop)
    n.setMotionX(0)
    n.setMotionY(0)
    n.setMotionZ(0)
    n.setPosition(px, py, pz)
    if (k == 41) w.playSoundAt(n.getPos(), "minecraft:entity.enderdragon.flap", 2, 0.7)
    if (k < 80) {
        w.spawnParticle(k <= 40 ? "smoke" : "crit", px, py + 0.2, pz, 0.4, 0.15, 0.4, 0.06, k <= 40 ? 3 : 8)
        return
    }

    stopSlam(n)
    n.say("给我！干他妈的！！！")
    breakFloor(n)
    w.playSoundAt(n.getPos(), "minecraft:entity.generic.explode", 3, 0.6)
    w.spawnParticle("largeexplode", x, y, z, 1, 0.2, 1, 0, 5)
    for (var i = 0; i < 48; i++) {
        var a = i * Math.PI / 24
        w.spawnParticle("cloud", x + 3*Math.cos(a), y + 0.1, z + 3*Math.sin(a), 0.15, 0.2, 0.15, 0.1, 3)
    }
}

function breakFloor(n) {
    // 普通地板，保存方块 ID 和元数据。中心范围内不要放容器。
    var floor = []
    var y = CENTER[1]
    for (var dx = -3; dx <= 3; dx++) {
        for (var dz = -3; dz <= 3; dz++) {
            if (dx*dx + dz*dz > 9) continue
            var x = CENTER[0] + dx, z = CENTER[2] + dz
            var b = n.world.getBlock(x, y, z)
            if (b && b.getName() != "minecraft:air")
                floor.push([x, y, z, String(b.getName()), b.getMetadata()])
        }
    }
    n.getStoreddata().put(SAVE, JSON.stringify({
        floor: floor, resist: n.stats.getResistance(0), attack: n.stats.getMelee().getStrength()
    }))
    for (var i = 0; i < floor.length; i++) {
        var p = floor[i]
        n.world.setBlock(p[0], p[1], p[2], "minecraft:air", 0)
    }
    n.world.playSoundAt(n.getPos(), "minecraft:block.stone.break", 3, 0.6)
}

function spawnFlags(n) {
    var t = n.getTempdata()
    t.put("banner.used", 1)
    for (var i = 0; i < 3; i++) if (!FLAGS[i].pos) return
    // 三个位分别代表血、守、攻。旗帜死亡时只清掉自己的位。
    t.put("banner.mask", 7)
    try {
        for (var i = 0; i < 3; i++) {
            var p = FLAGS[i].pos
            var flag = n.world.spawnClone(p[0], p[1], p[2], TAB, FLAGS[i].name)
            if (!flag) throw new Error("找不到克隆 " + FLAGS[i].name)
            t.put("banner." + i, flag)
            flag.getTempdata().put("banner.owner", n)
            flag.getTempdata().put("banner.bit", 1 << i)
        }
        n.timers.forceStart(TIMEOUT, 600, false)
    } catch (err) {
        clearFlags(n)
        throw err
    }
}

function timer(e) {
    var n = e.npc
    if (e.id == SLAM) return slamStep(n)
    if (e.id == RESET) {
        if (!n.getAttackTarget()) resetFight(n)
        return
    }
    if (e.id != TIMEOUT && e.id != CHECK) return
    var mask = Number(n.getTempdata().get("banner.mask"))
    if (!mask) return
    clearFlags(n)
    var base = JSON.parse(String(n.getStoreddata().get(SAVE)))
    if (mask & 2) n.stats.setResistance(0, Math.min(2, base.resist + 0.2))
    if (mask & 4) n.stats.getMelee().setStrength(Math.round(base.attack * 1.2))
    if (mask & 1) {
        var players = n.world.getNearbyEntities(CENTER[0], CENTER[1], CENTER[2], RANGE, 1)
        for (var i = 0; i < players.length; i++) {
            var player = players[i]
            if (player.isAlive() && player.getGamemode() != 1 && player.getGamemode() != 3)
                player.setHealth(player.getHealth() / 2)
        }
    }
}

function clearFlags(n) {
    var t = n.getTempdata()
    t.remove("banner.mask")
    n.timers.stop(TIMEOUT)
    n.timers.stop(CHECK)
    for (var i = 0; i < 3; i++) {
        var flag = t.get("banner." + i)
        if (flag) {
            flag.getTempdata().remove("banner.owner")
            flag.despawn()
            t.remove("banner." + i)
        }
    }
}

function resetFight(n) {
    stopSlam(n)
    n.timers.stop(RESET)
    clearFlags(n)
    n.getTempdata().remove("banner.used")
    var data = n.getStoreddata()
    if (!data.has(SAVE)) return
    var base = JSON.parse(String(data.get(SAVE)))
    n.stats.setResistance(0, base.resist)
    n.stats.getMelee().setStrength(base.attack)
    for (var i = 0; i < base.floor.length; i++) {
        var p = base.floor[i]
        n.world.setBlock(p[0], p[1], p[2], p[3], p[4])
    }
    data.remove(SAVE)
}

