// 模拟本项目 DataTimers 的倒计时，非完整 Minecraft 服务端。
module.exports=function clock(dispatch){
    let now=0;
    const table=new Map(),events=[];
    function forceStart(id,delay,repeat){
        if(!Number.isInteger(delay)||delay<0||typeof repeat!=="boolean")throw Error("timer 参数无效");
        table.set(id,{delay,left:delay,repeat});
    }
    const timers={forceStart,stop:id=>table.delete(id),has:id=>table.has(id)};
    function advance(ticks){
        for(let i=0;i<ticks;i++){
            now++;
            for(const [id,task] of Array.from(table)){
                if(table.get(id)!==task||task.left-- > 0)continue;
                if(task.repeat)task.left=task.delay;
                else table.delete(id);
                events.push([now,id]);
                dispatch(id,now);
            }
        }
    }
    return {timers,events,advance,get now(){return now}};
};
