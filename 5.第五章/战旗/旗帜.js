// 三个克隆共用，设为原地不动、死亡不重生。
function died(e) {
    var data = e.npc.getTempdata()
    var boss = data.get("banner.owner")
    if (!boss) return
    var t = boss.getTempdata()
    var mask = Number(t.get("banner.mask"))
    // 已经只剩一面时锁定效果，即使同一击杀死三面也照常结算。
    if (!(mask & (mask - 1))) return
    mask &= ~Number(data.get("banner.bit"))
    t.put("banner.mask", mask)
    if (!(mask & (mask - 1))) boss.timers.forceStart(7402, 1, false)
}
