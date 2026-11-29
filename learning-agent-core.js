'use strict';
(function(root){
  function plan(state,terms,questions,now=Date.now()){
    const catalog=new Map(terms.map(t=>[t.id,t])), stats=state.assessment?.stats||{}, grouped=new Map();
    for(const q of questions){
      if(!catalog.has(q.termId))continue;
      const s=stats[q.id];if(!s||!(s.right>0||s.wrong>0))continue;
      const item=grouped.get(q.termId)||{termId:q.termId,wrong:0,attempts:0,lastAt:0};
      item.attempts+=Math.max(0,Number(s.right)||0)+Math.max(0,Number(s.wrong)||0);
      if(s.wrong>0&&s.lastCorrect!==true)item.wrong++;
      grouped.set(q.termId,item);
    }
    for(const session of state.assessment?.history||[]){
      if(!session.submitted||!Number.isFinite(session.endedAt)||session.endedAt>now)continue;
      for(const id of session.questionIds||[]){const q=questions.find(q=>q.id===id),item=q&&grouped.get(q.termId);if(item)item.lastAt=Math.max(item.lastAt,session.endedAt);}
    }
    const all=[...grouped.values()].map(x=>({...x,title:catalog.get(x.termId).zh||catalog.get(x.termId).en,type:x.wrong?'repair':x.lastAt&&now-x.lastAt>=2*86400000?'review':'consolidate'}));
    const rank={repair:0,review:1,consolidate:2};
    all.sort((a,b)=>rank[a.type]-rank[b.type]||b.wrong-a.wrong||a.lastAt-b.lastAt||String(a.termId).localeCompare(String(b.termId)));
    return {items:all.slice(0,3),wrong:all.reduce((n,x)=>n+x.wrong,0),due:all.filter(x=>x.type==='review').length,completed:Array.isArray(state.done)?state.done.length:0};
  }
  const api={plan};if(typeof module==='object'&&module.exports)module.exports=api;else root.LearningAgentCore=api;
})(typeof window==='object'?window:globalThis);
