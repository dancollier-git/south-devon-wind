import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import worker,{check} from './worker.mjs';
const now=Date.parse('2026-12-04T17:40:00Z');
function fixture({age=61,stamp,runs=[],status=200,dispatchStatus=204,token='test',runsStatus=200}={}) {
 const db=new DatabaseSync(':memory:');
 const env={GITHUB_TOKEN:token,WATCHDOG_DB:{prepare(sql){let args=[];return {bind(...v){args=v;return this},async run(){return {meta:db.prepare(sql).run(...args)}}}}}};
 let posts=0,calls=0;
 const request=async(url,opts)=>{calls++;
 if(url.includes('latest.json')) return new Response(JSON.stringify({observation_time:stamp===undefined?new Date(now-age*60000).toISOString():stamp}),{status});
 if(url.includes('/runs?'))return new Response(JSON.stringify({workflow_runs:runs}),{status:runsStatus});
 assert.equal(opts.method,'POST');assert.deepEqual(JSON.parse(opts.body),{ref:'main'});posts++;
 return new Response(null,{status:dispatchStatus});
 };
 return {env,request,get posts(){return posts},get calls(){return calls}};
}
test('exactly 60 minutes is fresh and no GitHub request',async()=>{let f=fixture({age:60});assert.equal(await check(f.env,now,now,f.request),'fresh');assert.equal(f.calls,1)});
test('stale dispatches once even on simultaneous scheduled events',async()=>{let f=fixture();let results=await Promise.all([check(f.env,now,now,f.request),check(f.env,now,now,f.request)]);assert.deepEqual(results.sort(),['dispatched','duplicate scheduled hour']);assert.equal(f.posts,1)});
test('queued and running jobs suppress dispatch',async()=>{for(let status of ['queued','in_progress','waiting']){let f=fixture({runs:[{status}]});assert.match(await check(f.env,now,now,f.request),/active/);assert.equal(f.posts,0)}});
test('recent success suppresses dispatch',async()=>{let f=fixture({runs:[{status:'completed',conclusion:'success',updated_at:new Date(now-60000).toISOString()}]});assert.match(await check(f.env,now,now,f.request),/recently/);assert.equal(f.posts,0)});
test('malformed, absent and future timestamps fail closed',async()=>{for(let stamp of ['invalid',null,'2026-12-04T18:00:00Z']){let f=fixture({stamp});await assert.rejects(check(f.env,now,now,f.request),/Invalid observation/);assert.equal(f.posts,0)}});
test('failed fetch and missing credentials fail closed',async()=>{for(let options of [{status:503},{token:''},{runsStatus:403}]){let f=fixture(options);await assert.rejects(check(f.env,now,now,f.request));assert.equal(f.posts,0)}});
test('failed dispatch not retried in same hour; next hour allowed',async()=>{let f=fixture({dispatchStatus:500});await assert.rejects(check(f.env,now,now,f.request),/dispatch HTTP/);assert.equal(await check(f.env,now,now,f.request),'duplicate scheduled hour');await assert.rejects(check(f.env,now+3600000,now+3600000,f.request),/dispatch HTTP/);assert.equal(f.posts,2)});
test('HTTP cannot dispatch',async()=>assert.equal((await worker.fetch()).status,404));


const {checkForecast} = await import('./worker.mjs');
const morning = Date.parse('2026-12-05T06:40:00Z');
function forecastFixture({healthy=true, time=morning, runs=[], denied=false, missing=false, mutate=()=>{}, runStatus=200, dispatchStatus=204}={}) {
 const db=new DatabaseSync(':memory:');
 const env={GITHUB_TOKEN:'test',WATCHDOG_DB:{prepare(sql){let args=[];return {bind(...v){args=v;return this},async run(){return {meta:db.prepare(sql).run(...args)}}}}}};
 const stamp=new Date(time-(healthy?60000:86400000)).toISOString();
 const source={location:'south_milton',status:'ok',retrieved_at:stamp};
 const f={retrieved_at:stamp,snapshots:[{...source,kind:'marine'},{...source,kind:'wind',weather_status:'ok'}],coastal:{surf:{status:'ok',retrieved_at:stamp},tides:{status:'ok',retrieved_at:stamp}}};
 const a={generated_at:stamp,locations:{bigbury:{},south_milton:{}}};
 mutate(f,a);
 const posts=[];
 let reads=0;
 const request=async(url,opts)=>{
  if(url.includes('/contents/docs/')){
   reads++;
   if(denied && opts.headers.Authorization) return new Response(null,{status:403});
   if(missing) return new Response(null,{status:404});
   return Response.json(url.includes('forecast.json')?f:a);
  }
  if(url.includes('latest.json')) return Response.json({observation_time:new Date(time-61*60000).toISOString()});
  if(url.includes('/runs?')) return Response.json({workflow_runs:runs},{status:runStatus});
  assert.equal(opts.method,'POST');assert.deepEqual(JSON.parse(opts.body),{ref:'main'});posts.push(url);
  return new Response(null,{status:dispatchStatus});
 };
 return {env,request,posts,get reads(){return reads}};
}
test('forecast before 02:00 UK skips without requests (GMT and BST)',async()=>{
 for(const t of [Date.parse('2026-12-05T01:40Z'),Date.parse('2026-07-05T00:40Z')]){
  const f=forecastFixture({time:t});assert.equal(await checkForecast(f.env,t,t,f.request),'before forecast window');assert.equal(f.reads,0)
 }
});
test('healthy forecast today skips dispatch even with restricted token',async()=>{
 for(const denied of [false,true]){let f=forecastFixture({denied});assert.equal(await checkForecast(f.env,morning,morning,f.request),'forecast fresh');assert.equal(f.posts.length,0)}
});
test('missing, stale or unhealthy forecast dispatches once',async()=>{
 for(const opts of [{healthy:false},{missing:true},{mutate:f=>f.snapshots.pop()},{mutate:f=>f.snapshots[1].weather_status='unavailable'},{mutate:f=>f.coastal.tides.status='error'},{mutate:(f,a)=>delete a.locations.bigbury},{mutate:(f,a)=>a.generated_at='2026-12-04T06:37:00Z'}]){
  let f=forecastFixture(opts);
  const results=await Promise.all([checkForecast(f.env,morning,morning,f.request),checkForecast(f.env,morning,morning,f.request)]);
  assert.deepEqual(results.sort(),['duplicate forecast hour','forecast dispatched']);assert.equal(f.posts.length,1);assert.match(f.posts[0],/wind.yml\/dispatches$/)
 }
});
test('active or recent failed forecast suppresses duplicate recovery',async()=>{
 for(const runs of [[{status:'queued'}],[{status:'completed',conclusion:'failure',updated_at:new Date(morning-60000).toISOString()}]]){
  let f=forecastFixture({healthy:false,runs});assert.match(await checkForecast(f.env,morning,morning,f.request),/active or recently/);assert.equal(f.posts.length,0)
 }
});
test('forecast and observations use independent persistent slots',async()=>{
 let f=forecastFixture({healthy:false});
 assert.equal(await check(f.env,morning,morning,f.request),'dispatched');
 assert.equal(await checkForecast(f.env,morning,morning,f.request),'forecast dispatched');
 assert.equal(await check(f.env,morning,morning,f.request),'duplicate scheduled hour');
 assert.equal(await checkForecast(f.env,morning,morning,f.request),'duplicate forecast hour');
 assert.equal(f.posts.length,2);
});
test('failed forecast dispatch retains the hour claim and next hour recovers',async()=>{
 let f=forecastFixture({healthy:false,dispatchStatus:500});
 await assert.rejects(checkForecast(f.env,morning,morning,f.request),/Forecast dispatch HTTP/);
 assert.equal(await checkForecast(f.env,morning,morning,f.request),'duplicate forecast hour');
 await assert.rejects(checkForecast(f.env,morning+3600000,morning+3600000,f.request),/Forecast dispatch HTTP/);
 assert.equal(f.posts.length,2);
});
