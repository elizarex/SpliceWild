/* The last file: the giant cities take hold of the main loop's own functions, which only exist once game.js has been read. */
{const o=arrive;arrive=()=>{if(CT.on&&!room){ctSlide();ctSeen();ctMark()}o()}}
{const o=hud;hud=()=>{o();if(CT.on&&!room&&S&&W){const d=CT.district(S.x+CT.ox,S.y+CT.oy);$('place').textContent=d.n;$('coins').textContent=`${S.coins} coins · ${mtTime()} · level ${W.lvAt(S.x,S.y)}`}}}
{const o=settle;settle=async r=>{if(CT.on&&r.over==='lose'){if(room)closeRoom(false);const A=CT.at(CT.c,'gate');CT.go(A.x,A.y+5);S.rest=CT.c;const T=W.towns;W.towns=[W.ctTown];try{return await o(r)}finally{delete W.towns;W.towns===T||(W.towns=T)}}return o(r)}}
{const o=travel;travel=t=>{if(CT.on)CT.leave();return o(t)}}{const o=mtFoot;mtFoot=c=>{if(CT.on){room&&closeRoom(false);CT.leave()}return o(c)}}
{const o=save;save=(...a)=>{if(!CT.on||!S)return o(...a);const x=S.x,y=S.y;ctMark();if(room){S.ct.gx=room.ox+CT.ox;S.ct.gy=room.oy+CT.oy}S.x=CT.back.x;S.y=CT.back.y;try{return o(...a)}finally{S.x=x;S.y=y}}}
{const o=bootWorld;bootWorld=w=>{const c=S.ct&&S.ct.in&&isCity(S.ct.c)?{...S.ct}:null;CT.on=false;CT.c=null;CT.IW=null;ctSb_.clear();o(w);if(c&&Number.isFinite(c.gx)&&Number.isFinite(c.gy))CT.enter(c.c,'gate',clamp(c.gx|0,200,CTN-200),clamp(c.gy|0,200,CTN-200))}}
{const o=update;update=dt=>{if(!WV.on)return o(dt);whTick(dt);if(WV.on&&isFree())stroll(nearBy().npcs,dt)}}
{const o=drawWorld;drawWorld=(now,dt)=>{if(WV.on)streamChunks(Math.abs(WV.v)>20?3:2);whParked();rrShow();o(now,dt)}}
{const o=toTitle;toTitle=(...a)=>{if(WV.on)whOff(1);WV.park=null;return o(...a)}}
{const o=enterRoom;enterRoom=(b,at)=>{if(WV.on)whOff();return o(b,at)}}
{const o=actButton;actButton=()=>{if(WV.on){$('act').hidden=true;return}o();if($('act').hidden&&isFree()&&whNear()){$('act').hidden=false;$('act').textContent='X: get in'}}}
