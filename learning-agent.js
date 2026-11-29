'use strict';
(function(){
  let active=null;
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const snapshot=()=>LearningAgentCore.plan(state,keywordCatalog,assessmentBank);
  const reasons=x=>x.type==='repair'?`有 ${x.wrong} 題最近一次仍答錯，先釐清概念，再重新作答。`:x.type==='review'?'距離最近交卷已至少兩天，建議用短測驗回想重點。':'已有作答紀錄，可換題檢查是否能獨立運用。';
  function panel(){
    const p=snapshot();return `<section class="learning-agent" aria-labelledby="learning-agent-title"><div class="agent-heading"><div><span class="eyebrow">YOUR NEXT LEARNING STEP · 試用版</span><h2 id="learning-agent-title">個人學習 Agent</h2><p>根據你的作答紀錄，安排今天的一小步。</p></div><span class="agent-badge">約 5–10 分鐘</span></div><div class="agent-facts"><span>已完成課程 <b>${p.completed}</b></span><span>待釐清題目 <b>${p.wrong}</b></span><span>建議複習主題 <b>${p.due}</b></span></div><div class="agent-grid">${p.items.length?p.items.map(x=>`<article><small>${{repair:'先補強',review:'再回想',consolidate:'再驗證'}[x.type]}</small><h3>${esc(x.title)}</h3><p>${reasons(x)}</p><div class="agent-actions"><button data-learn-keyword="${esc(x.termId)}">閱讀概念</button><button class="primary" data-agent-practice="${esc(x.termId)}">短練習（最多 3 題）→</button></div></article>`).join(''):`<article class="agent-empty"><h3>先認識你的起點</h3><p>目前沒有可用的詞條測驗紀錄。先做一份自我測驗，交卷後會依實際作答整理建議。</p><a class="agent-link" href="#assessment">前往題庫與自我測驗 →</a></article>`}</div><details class="agent-how"><summary>建議如何產生？</summary><p>先處理最近一次仍答錯的題目，再安排距離最近交卷至少兩天的主題，最後是其他已作答主題。這是規則排序；兩天是試用版的複習間隔，不代表已測得遺忘程度。完成課程或勾選「已理解」不視為掌握證據。</p><p>作答紀錄沿用目前登入帳號的進度同步。AI 只在你按下按鈕時，根據簡短紀錄與教材摘要說明建議；不傳送筆記、姓名或 Email。</p></details><button data-agent-ai ${p.items.length?'':'disabled'}>請 AI 說明我的學習安排</button><div class="agent-ai-answer" role="status" aria-live="polite"></div></section>`;
  }
  function cancel(){active?.controller.abort();active=null;}
  async function explain(button){
    const auth=window.AIStudioAuth;if(!auth?.ready)return;
    cancel();const account=auth.accountId,version=auth.sessionVersion,p=snapshot(),box=button.closest('.learning-agent').querySelector('.agent-ai-answer');
    const controller=new AbortController(),task={controller};active=task;
    const current=()=>active===task&&auth.ready&&auth.accountId===account&&auth.sessionVersion===version&&box.isConnected;
    button.disabled=true;box.textContent='正在整理你的學習建議…';
    const context=p.items.map(x=>{const t=keywordCatalog.find(t=>t.id===x.termId);return `${x.title}：${reasons(x)} 教材：${String(t?.definition||t?.desc||t?.summary||'').slice(0,90)}`;}).join('\n').slice(0,550);
    const timer=setTimeout(()=>controller.abort(),45000);
    try{
      const response=await auth.request('/tutor',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({action:'ask',context,messages:[{role:'user',content:'請根據提供的學習紀錄，用繁體中文、150字以內解釋今天應如何學習。列出閱讀、回想、練習的具體行動，不臆測能力，不宣稱已掌握。沒有足夠教材時不要編造。'}]})});
      if(!response.ok)throw Error(response.status===429?'本次問答次數已達限制，請稍後再試。':response.status===401?'登入已到期，請重新登入。':'AI 暫時無法回覆，仍可使用上方學習安排。');
      const data=await response.json();if(typeof data.answer!=='string'||!data.answer.trim())throw Error('AI 未提供內容，請稍後再試。');
      if(current()){box.textContent='AI 建議｜請配合教材核對\n\n'+data.answer.slice(0,5000);}
    }catch(error){if(current())box.textContent=error.name==='AbortError'?'回覆逾時，請再試一次。':error.message;}
    finally{clearTimeout(timer);if(current())button.disabled=false;if(active===task)active=null;}
  }
  window.LearningAgent={panel,cancel};
  document.addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-agent-ai'))explain(b);
    if(b.dataset.agentPractice){
      const id=b.dataset.agentPractice;if(!keywordCatalog.some(t=>t.id===id))return;
      try{newAssessmentSession({title:'個人學習 Agent・短練習',count:3,mode:'practice',minutes:0,seed:Date.now()>>>0,kind:'all',domains:[],difficulties:[],termId:id});assessmentTab='test';location.hash='assessment';render();}
      catch(error){toast(error.message||'無法建立練習，請先完成目前試卷。');}
    }
  });
  window.addEventListener('hashchange',cancel);
})();
