//一个用线程调用木偶动画、代替普通平A的例子、出伤也可以嵌入弹反判定

//动作
var js=0
var a=0
var b=0
var sh=23//普通伤害
var sh1=38//暴击伤害
function init(event){
    js=0
    event.npc.ai.setRetaliateType(0)
    event.npc.getTimers().stop(123)
}
function meleeAttack(event){
    event.npc.getStats().getMelee().setStrength(0)
    if(event.npc.timers.has(123)==false && event.npc.timers.has(223)==false){
        a=Math.round(Math.random()*4)//动作
        b=Math.round(Math.random()*4)//动作变式
        event.setCanceled(true)
        event.npc.job.getPart(0).setRotation(180,180,180)
        event.npc.job.getPart(1).setRotation(180,180,180)
        event.npc.job.getPart(2).disabled = false
        event.npc.updateClient()
        event.npc.timers.forceStart(123,0,true);
    }
}//在播放动画期间只造成一次伤害，防止多段伤害。

function modao(event){//暴击动作
    if(js==1){
        event.npc.job.getPart(0).disabled = false
        event.npc.job.getPart(1).disabled = false
        event.npc.job.getPart(2).disabled = false
        event.npc.job.getPart(3).disabled = false
        event.npc.updateClient()
    }

    if(js==2){
        event.npc.job.setIsAnimated(true)
        event.npc.job.setAnimationSpeed(4)
        event.npc.job.getPart(6).setRotation(180,180,180)
        event.npc.job.getPart(7).setRotation(60,205,160)
        event.npc.job.getPart(8).setRotation(32,169,205)
        event.npc.job.getPart(9).setRotation(180,180,180)
        event.npc.updateClient()
    }

    if(js==12){
        event.npc.job.getPart(0).setRotation(180,180,180)
        event.npc.job.getPart(1).setRotation(60,205,160)
        event.npc.job.getPart(2).setRotation(32,169,205)
        event.npc.job.getPart(3).setRotation(180,180,180)
        event.npc.job.setIsAnimated(false)
        event.npc.updateClient()
    }

    if(js==15){
        event.npc.job.setIsAnimated(true)
        event.npc.job.setAnimationSpeed(5)
        event.npc.job.getPart(7).setRotation(124,215,180)
        event.npc.job.getPart(8).setRotation(215,159,180)
        event.npc.getMCEntity().setCurrentAnimation(4)
        event.npc.updateClient()
        event.npc.getStats().getMelee().setStrength(sh1)//暴击
    }

    if(js==22){
        event.npc.job.getPart(1).setRotation(124,215,180)
        event.npc.job.getPart(2).setRotation(215,159,180)
        event.npc.job.setIsAnimated(false)
        event.npc.updateClient()
        event.npc.getStats().getMelee().setStrength(0)
    }

    if(js==22){
        event.npc.job.getPart(0).setRotation(180,180,180)
        event.npc.job.getPart(3).setRotation(180,180,180)
        event.npc.job.getPart(4).setRotation(180,180,180)
        event.npc.job.getPart(5).setRotation(180,180,180)
        event.npc.job.getPart(0).disabled = true
        event.npc.job.getPart(1).disabled = true
        event.npc.job.getPart(2).disabled = true
        event.npc.job.getPart(3).disabled = true
        event.npc.job.getPart(4).disabled = true
        event.npc.job.getPart(5).disabled = true
        event.npc.getMCEntity().setCurrentAnimation(0)
        event.npc.getStats().getMelee().setStrength(0)
        event.npc.updateClient()
        js=0
        event.npc.timers.stop(123);
    }

}


function timer(event){
    if(event.id == 123){
        js++
        //event.npc.timers.stop(123);
        if(a>=2){

            if(js==1){
            event.npc.job.getPart(0).disabled = false
            event.npc.job.getPart(1).disabled = false
            event.npc.job.getPart(2).disabled = false
            event.npc.job.getPart(3).disabled = false
            event.npc.updateClient()
            event.npc.getStats().getMelee().setStrength(0)
            }

            if(js==2){
            event.npc.job.setIsAnimated(true)
            event.npc.job.setAnimationSpeed(5)
            event.npc.job.getPart(6).setRotation(195,180,180)
            event.npc.job.getPart(7).setRotation(187,162,177)
            event.npc.job.getPart(8).setRotation(235,169,202)
            event.npc.job.getPart(9).setRotation(187,195,180)
            event.npc.updateClient()
            }

            if(js==12){
            event.npc.job.getPart(0).setRotation(195,180,180)
            event.npc.job.getPart(1).setRotation(187,162,177)
            event.npc.job.getPart(2).setRotation(235,169,202)
            event.npc.job.getPart(3).setRotation(187,195,180)
            event.npc.job.setIsAnimated(false)
            event.npc.updateClient()
            event.npc.getStats().getMelee().setStrength(0)
            }

            if(js==13){
            event.npc.job.setIsAnimated(true)
            event.npc.job.setAnimationSpeed(5)
            event.npc.job.getPart(6).setRotation(180,180,180)
            event.npc.job.getPart(7).setRotation(134,185,167)
            event.npc.job.getPart(8).setRotation(119,157,200)
            event.npc.job.getPart(9).setRotation(174,144,180)
            event.npc.updateClient()
            event.npc.getStats().getMelee().setStrength(sh)
            }

            if(js==21){
            event.npc.job.getPart(0).setRotation(180,180,180)
            event.npc.job.getPart(1).setRotation(134,185,167)
            event.npc.job.getPart(2).setRotation(119,157,200)
            event.npc.job.getPart(3).setRotation(174,144,180)
            event.npc.job.setIsAnimated(false)
            event.npc.updateClient()
            event.npc.getStats().getMelee().setStrength(0)
            }

            if(js==22){
            event.npc.job.getPart(0).disabled = true
            event.npc.job.getPart(1).disabled = true
            event.npc.job.getPart(2).disabled = true
            event.npc.job.getPart(3).disabled = true
            event.npc.job.getPart(4).disabled = true
            event.npc.job.getPart(5).disabled = true
            event.npc.getStats().getMelee().setStrength(0)
            event.npc.updateClient()
            js=0
            event.npc.ai.setWalkingSpeed(4)
            event.npc.timers.stop(123);
            }


        }else if(a>=1){
            if(b>2){
                if(js==1){
                event.npc.job.getPart(0).disabled = false
                event.npc.job.getPart(1).disabled = false
                event.npc.job.getPart(2).disabled = false
                event.npc.job.getPart(3).disabled = false
                event.npc.updateClient()
                event.npc.getStats().getMelee().setStrength(0)
                }

                if(js==2){
                event.npc.job.setIsAnimated(true)
                event.npc.job.setAnimationSpeed(5)
                event.npc.job.getPart(6).setRotation(185,223,180)
                event.npc.job.getPart(7).setRotation(159,162,170)
                event.npc.job.getPart(8).setRotation(0,180,134)
                event.npc.job.getPart(9).setRotation(182,206,180)
                event.npc.updateClient()
                }

                if(js==12){
                event.npc.job.getPart(0).setRotation(185,223,180)
                event.npc.job.getPart(1).setRotation(159,162,170)
                event.npc.job.getPart(2).setRotation(0,180,134)
                event.npc.job.getPart(3).setRotation(182,206,180)
                event.npc.job.setIsAnimated(false)
                event.npc.updateClient()
                }

                if(js==13){
                event.npc.job.setIsAnimated(true)
                event.npc.job.setAnimationSpeed(5)
                event.npc.job.getPart(6).setRotation(183,190,180)
                event.npc.job.getPart(7).setRotation(143,221,170)
                event.npc.job.getPart(8).setRotation(151,197,109)
                event.npc.job.getPart(9).setRotation(182,162,180)
                event.npc.updateClient()
                event.npc.getStats().getMelee().setStrength(sh)

                }

                if(js==21){
                event.npc.job.getPart(0).setRotation(183,190,180)
                event.npc.job.getPart(1).setRotation(143,221,170)
                event.npc.job.getPart(2).setRotation(151,197,109)
                event.npc.job.getPart(3).setRotation(182,162,180)
                event.npc.job.setIsAnimated(false)
                event.npc.updateClient()
                event.npc.getStats().getMelee().setStrength(0)
                event.npc.ai.setWalkingSpeed(0)
                }

                if(js==22){
                event.npc.job.getPart(0).disabled = true
                event.npc.job.getPart(1).disabled = true
                event.npc.job.getPart(2).disabled = true
                event.npc.job.getPart(3).disabled = true
                event.npc.updateClient()
                js=0
                event.npc.getStats().getMelee().setStrength(0)
                event.npc.ai.setWalkingSpeed(4)
                event.npc.timers.stop(123);
                }
            }else{
                if(b>=1){
                    if(js==1){
                    event.npc.job.getPart(1).disabled = false
                    event.npc.job.getPart(2).disabled = false
                    event.npc.updateClient()
                    event.npc.getStats().getMelee().setStrength(0)
                    }

                    if(js==2){
                        event.npc.job.setIsAnimated(true)
                        event.npc.job.setAnimationSpeed(5)
                        event.npc.job.getPart(7).setRotation(87,122,240)
                        event.npc.job.getPart(8).setRotation(116,143,168)
                        event.npc.updateClient()
                    }

                    if(js==12){
                        event.npc.job.getPart(1).setRotation(87,122,240)
                        event.npc.job.getPart(2).setRotation(116,143,168)
                        event.npc.job.setIsAnimated(false)
                        event.npc.updateClient()
                    }

                    if(js==13){
                        event.npc.job.setIsAnimated(true)
                        event.npc.job.setAnimationSpeed(5)
                        event.npc.job.getPart(7).setRotation(112,193,240)
                        event.npc.job.getPart(8).setRotation(9,143,168)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(sh)
                    }

                    if(js==21){
                        event.npc.job.getPart(1).setRotation(112,193,240)
                        event.npc.job.getPart(2).setRotation(9,143,168)
                        event.npc.job.setIsAnimated(false)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(0)
                    }

                    if(js==28){
                        event.npc.job.setIsAnimated(true)
                        event.npc.job.setAnimationSpeed(5)
                        event.npc.job.getPart(7).setRotation(77,116,240)
                        event.npc.job.getPart(8).setRotation(272,174,200)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(sh)
                    }

                    if(js==36){
                        event.npc.job.getPart(1).setRotation(77,116,240)
                        event.npc.job.getPart(2).setRotation(272,174,200)
                        event.npc.job.setIsAnimated(false)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(0)
                    }

                    if(js==37){
                        event.npc.job.getPart(1).disabled = true
                        event.npc.job.getPart(2).disabled = true
                        event.npc.updateClient()
                        event.npc.ai.setWalkingSpeed(4)
                        js=0
                        event.npc.timers.stop(123);
                    }

                }else{
                    if(js==1){
                        event.npc.job.setIsAnimated(true)
                        event.npc.job.setAnimationSpeed(5)
                        event.npc.job.getPart(7).setRotation(113,199,244)
                        event.npc.job.getPart(8).setRotation(81,169,107)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(sh)

                    }

                    if(js==9){
                        event.npc.job.getPart(1).setRotation(113,199,244)
                        event.npc.job.getPart(2).setRotation(81,169,107)
                        event.npc.job.setIsAnimated(false)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(0)
                    }

                    if(js==13){
                        event.npc.job.setIsAnimated(true)
                        event.npc.job.setAnimationSpeed(5)
                        event.npc.job.getPart(7).setRotation(136,129,244)
                        event.npc.job.getPart(8).setRotation(181,173,121)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(sh)

                    }
                    if(js==20){
                        event.npc.job.getPart(1).setRotation(136,129,244)
                        event.npc.job.getPart(2).setRotation(181,173,121)
                        event.npc.job.setIsAnimated(false)
                        event.npc.updateClient()
                        event.npc.getStats().getMelee().setStrength(0)
                    }


                    if(js==21){
                        //event.npc.job.getPart(1).disabled = true
                        //event.npc.job.getPart(2).disabled = true
                        event.npc.updateClient()
                        event.npc.ai.setWalkingSpeed(4)
                        js=0
                        event.npc.getStats().getMelee().setStrength(0)
                        event.npc.timers.stop(123);
                    }
                }
            }
        }else{
        modao(event)
        }
    }
}