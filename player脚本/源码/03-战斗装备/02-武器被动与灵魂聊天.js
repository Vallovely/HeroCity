//sheet2 //装备技能页
//狂战斧：每3次普攻+1层印记，每层+1级力量(3s)，上限10层，印记存5s
//右键释放，CD=层数*18s
//畸骨长剑：20%双倍，10%+80%伤害半倍
//== 灵魂剥夺中转：捕获聊天写入tempdata ==
function damagedEntity(e){var p=e.player;var item=p.mainhandItem;var t=p.tempdata;var time=new Date().getTime();var m=t.get("狂战计数");if(m==null)m=0;if(item!=null&&item.displayName=="§e§l◇§5生命逆流§e§l◇"){t.put("狂战战意",time+5000);m++;if(m>=3){var mark=t.get("狂战印记");if(mark==null)mark=0;if(mark<10){mark++;t.put("狂战印记",mark);p.addPotionEffect(5,60,mark-1,true)}m=0}t.put("狂战计数",m)}if(item!=null&&item.displayName.indexOf("畸骨长剑")!==-1){var r=Math.random();if(r<=0.2)e.damage*=2;else if(r>=0.9)e.damage*=0.5}}
function tick(e){var p=e.player;var t=p.tempdata;var time=new Date().getTime();var mark=t.get("狂战印记");var warTime=t.get("狂战战意");if(mark==null)mark=0;if(mark>=1&&warTime!=null&&warTime<=time){t.put("狂战印记",0);t.put("狂战计数",0);t.remove("狂战战意");p.message("§4§l你的怒火逐渐平息...")}}
function chat(e){var msg=e.message;if(msg==null||msg.length==0)return;if(msg.charAt(0)=="/"||msg.charAt(0)==".")return;e.player.tempdata.put("soulLastChat",msg)}
