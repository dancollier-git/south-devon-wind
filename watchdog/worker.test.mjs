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
