// Timestamp-based clocks keep elapsed time correct when a phone backgrounds the page.
(function(root){
 'use strict';
 const valid=n=>Number.isFinite(n)&&n>=0;
 function normalize(value,previousMs=0){
  const intervals=[];
  for(const interval of value?.intervals||[]){
   if(!interval||!valid(interval.start))continue;
   const prior=intervals.at(-1);if(prior?.end===null)prior.end=Math.max(prior.start,interval.start);
   const start=Math.max(interval.start,prior?.end||0);
   intervals.push({start,end:interval.end===null?null:valid(interval.end)?Math.max(start,interval.end):start});
  }
  return {previousMs:Math.max(0,Number(value?.previousMs??previousMs)||0),intervals};
 }
 const running=clock=>!!clock?.intervals?.length&&clock.intervals.at(-1).end===null;
 function start(clock,now=Date.now()){
  if(!running(clock))clock.intervals.push({start:Math.max(now,clock.intervals.at(-1)?.end||0),end:null});
  return clock;
 }
 function stop(clock,now=Date.now()){
  if(running(clock))clock.intervals.at(-1).end=Math.max(clock.intervals.at(-1).start,now);
  return clock;
 }
 function elapsed(clock,now=Date.now()){
  return Math.max(0,Number(clock?.previousMs)||0)+(clock?.intervals||[]).reduce((sum,i)=>sum+Math.max(0,(i.end??now)-i.start),0);
 }
 const startedAt=clock=>clock?.intervals?.[0]?.start??null;
 const endedAt=clock=>!running(clock)?clock?.intervals?.at(-1)?.end??null:null;
 const iso=t=>t===null?null:new Date(t).toISOString();
 function summary(clock,now=Date.now()){
  return {startedAt:iso(startedAt(clock)),endedAt:iso(endedAt(clock)),durationSeconds:Math.floor(elapsed(clock,now)/1000),running:running(clock),intervals:(clock?.intervals||[]).map(i=>({startedAt:iso(i.start),endedAt:iso(i.end)}))};
 }
 const api={normalize,running,start,stop,elapsed,startedAt,endedAt,summary};
 root.GymTiming=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
