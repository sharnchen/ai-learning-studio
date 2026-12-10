'use strict';
// Preserve attention term IDs; use the existing, tested numerical experiment.
(() => {
 const ids=new Set(['d9t1','d9t2']),prior=keywordExample,priorDef=keywordDefinitions;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const f=n=>Number(n.toFixed(5));
 for(const t of keywordCatalog)if(ids.has(t.id)){
  t.definition=t.id==='d9t2'?'由同一序列產生 Query、Key、Value，依匹配權重聚合可見位置的資訊，形成上下文化表示。':'以 Query 與 Key 的匹配程度決定權重，再聚合 Value 的資訊選擇機制；依來源可分 Self-Attention、Cross-Attention 等形式。';
  plainKeywordDefinitions[t.id]=t.id==='d9t2'?'讓每個詞元依需要讀取同一序列中其他可見位置的資訊。':'先決定要參考哪些資訊、各占多少權重，再把內容加權組合。';
 }
 keywordDefinitions=function(t){return ids.has(t.id)?'<div class="keyword-definition"><strong>白話說明</strong><p>'+esc(plainKeywordDefinitions[t.id])+'</p><strong>正式定義</strong><p>'+esc(t.definition)+'</p></div>':priorDef(t);};
 function projectionLabel(value){
  return String(value).split(/(W\^[QKV]|QK\^T)/g).map(part=>{
   if(!/^(W\^[QKV]|QK\^T)$/.test(part))return esc(part);
   return window.katex?window.katex.renderToString(part,{output:'mathml',throwOnError:true,trust:false}):esc(part).replace(/\^([QKVT])/g,'<sup>$1</sup>');
  }).join('');
 }
 function table(headers,rows){return '<div class="transformer-table"><table><thead><tr>'+headers.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+projectionLabel(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
 const matrix=m=>table(['Query / 位置','位置 1','位置 2'],m.map((r,i)=>['位置 '+(i+1),...r.map(x=>Number.isFinite(x)?f(x):'−∞')]));
 const sec=(n,title,html)=>'<section class="keyword-section transformer-chapter"><h2>'+n+'. '+esc(title)+'</h2>'+html+'</section>';
 function eq(latex,reading){return '<div class="transformer-equation">'+(window.katex?window.katex.renderToString(latex,{output:'mathml',displayMode:true,throwOnError:true,trust:false}):'')+'</div><p>'+esc(reading)+'</p>';}
 function diagram(){return '<figure class="transformer-figure"><svg viewBox="0 0 600 300" role="img" aria-label="同一序列產生 Q K V；Q K 計算權重，再加權聚合 V"><title>Self-Attention 資訊流</title><g fill="#eee9ff" stroke="#7959cb"><rect x="180" y="5" width="240" height="40" rx="7"/><rect x="10" y="85" width="170" height="40" rx="7"/><rect x="215" y="85" width="170" height="40" rx="7"/><rect x="420" y="85" width="170" height="40" rx="7"/><rect x="50" y="165" width="340" height="40" rx="7"/><rect x="180" y="250" width="240" height="40" rx="7"/></g><g text-anchor="middle" fill="#24334b" font-size="14"><text x="300" y="31">同一序列的輸入 X</text><text x="95" y="111">Query：要找什麼</text><text x="300" y="111">Key：匹配線索</text><text x="505" y="111">Value：提供內容</text><text x="220" y="191">內積 → 縮放 / 遮罩 → Softmax</text><text x="300" y="276">權重 A × V → 新表示 O</text></g><g fill="none" stroke="#68718d" stroke-width="2"><path d="M240 45L95 85M300 45V85M360 45L505 85M95 125L140 165M300 125L300 165M220 205L260 250M505 125L385 250"/></g></svg><figcaption>連線表示資料流：Q 與 K 決定權重，最後聚合的是 V。</figcaption></figure>';}
 function lesson(t){
  const api=window.TransformerLesson,r=api.compute(),a=r.A[0][0],b=r.A[0][1];
  return '<div data-self-attention-lesson="'+esc(t.id)+'">'+[
   sec(1,t.id==='d9t1'?'注意力機制：用途與自注意力的定位':'Self-Attention：為何需要上下文？','<p>注意力機制把目前的需求與可提供的資訊比較，決定各來源的權重，再聚合內容。以下先理解通用流程，再完整計算同一序列內的 Self-Attention。</p><p>例如「小明把球交給小華，因為他要離開」，理解「他」需要參考周圍內容。這句本身有歧義，注意力能建立關聯，但不保證唯一判斷代詞指涉。</p>'),
   sec(2,'從單一詞元走向上下文化表示','<p>每個 Token 最初轉成向量，但它在句中的作用仍取決於其他位置。Self-Attention 讓每個位置直接讀取其他可見位置，更新自己的表示，而不是只看孤立詞語。</p><p>一次更新分為：提出查詢、比較線索、決定權重、聚合內容。模型用資料與訓練損失學習投影，不是由人逐條指定每個詞該看誰。</p>'),
   sec(3,'Self 是來源關係，不是只看自己',table(['機制','Query 來源','Key、Value 來源'],[['Self-Attention','目前序列','同一序列'],['Cross-Attention','一個序列','另一序列或資訊來源']])+'<p>沒有遮罩限制時，位置通常可讀取同序列所有位置，包括自己。因果遮罩決定可見性，Self／Cross 決定資訊來源，兩者不能混為一談。以下三組投影共用 X，特指 Self-Attention。Cross-Attention 由 X_q 產生 Q，另一來源 X_s 產生 K、V；查詢長度 n_q 與來源長度 n_k 可以不同，權重矩陣為 n_q×n_k，輸出為 n_q×dᵥ。</p>'),
   sec(4,'Q、K、V 的意義與資料流',diagram()+table(['符號','英文','作用'],[['Q','Query','目前位置用來尋找資訊的條件表示'],['K','Key','供 Query 比較的匹配線索'],['V','Value','最後被加權聚合的內容']])+'<p>可比喻為找資料的條件、索引線索及實際內容，但三者都是數值向量，不是人工整理的關鍵字清單。Q 也不一定是一句使用者問題。</p>'),
   sec(5,'投影矩陣：同源為何還有三組向量？',eq('Q=XW^{Q},\\quad K=XW^{K},\\quad V=XW^{V}','同一輸入分別乘上三組可學習的權重矩陣，得到用途不同的表示')+table(['符號','尺寸','意義'],[['X','n×d','n 個詞元；每列用 d 個數值表示一個詞元'],['W^Q','d×dₖ','Query 權重：學習用什麼條件尋找資訊'],['W^K','d×dₖ','Key 權重：學習供 Query 比較的匹配線索'],['W^V','d×dᵥ','Value 權重：學習最後被加權組合的內容'],['Q、K','各為 n×dₖ','各有 n 列；每列分別是一個 Query 或 Key'],['V','n×dᵥ','n 個位置各自提供 dᵥ 維內容'],['n、d','正整數','序列長度、輸入特徵維度'],['dₖ、dᵥ','正整數','每頭匹配維度、每頭內容維度']])+'<p><b>先分清上標：</b>W 的 Q、K、V 上標是矩陣名稱標記，不是次方；矩陣右上角 T 表示轉置。e 的上標則是指數，三者不可混為一談。</p><p><b>投影是什麼？</b>此處指可學習的線性轉換，不一定降維，也不要求是正交投影。三組矩陣的參數分別接受訓練損失與反向傳播更新；用途不同，不要求數值相同，也不保證結果必然不同。</p>'+eq('\\underbrace{X}_{n\\times d}\\underbrace{W^Q}_{d\\times d_k}=\\underbrace{Q}_{n\\times d_k}','矩陣乘法的內側 d 必須相同，輸出保留外側的 n 與 dₖ')+'<p><b>為何 Q、K 同維？</b>下一步需要逐列做內積，因此二者每列都必須有 dₖ 個分量。V 不參與這個內積，dᵥ 可以不同。這裡採單一注意力頭、忽略偏置與批次；部分實作另有偏置。</p><p><b>用不同尺寸核對：</b>取 n＝2、d＝3、dₖ＝2、dᵥ＝1，X＝[[1,0,2],[0,1,1]]；Query 權重為 [[1,0],[0,1],[1,1]]，Key 權重為 [[0,1],[1,0],[1,0]]，Value 權重為 [[1],[2],[0]]。矩陣相乘得到 Q＝[[3,2],[1,2]]、K＝[[2,1],[2,0]]、V＝[[1],[2]]。例如 Q 第一列為 [1×1＋0×0＋2×1, 1×0＋0×1＋2×1]＝[3,2]。這是另設的尺寸示例；下方互動仍用原本的二維資料。</p>'),
   sec(6,'核心公式與四個計算步驟',eq('S=\\frac{QK^T}{\\sqrt{d_k}}+M,\\quad A=\\operatorname{softmax}_{\\rm row}(S),\\quad O=AV','內積比較 → 縮放及遮罩 → 逐列 Softmax → 聚合 Value')+table(['項目','解釋'],[['T','轉置，讓 Q 的每列與 K 的每列比較'],['S、M','分數與加法遮罩；不可見項使用 −∞'],['Aᵢⱼ','Query 位置 i 對 Key 位置 j 的權重'],['O','n×dᵥ 的輸出表示']])+'<p>每列至少有一個可見位置時，Softmax 的每列權重加總為 1，不是整張表加總為 1；此處尚未套用 Attention Dropout。Q 與 K 決定權重，V 才是被聚合的資訊。S、M、A 都為 n×n；(n×n) 的 A 乘 (n×dᵥ) 的 V，得到 n×dᵥ 的 O。</p>'),
   sec(7,'完整算例一：先列清楚輸入與參數','<p>取兩個位置，d＝dₖ＝dᵥ＝2。X、W<sup>Q</sup>、W<sup>K</sup> 都是 [[1,0],[0,1]]，W<sup>V</sup>＝[[2,0],[0,1]]，因此：</p>'+table(['位置','Q','K','V'],[['1','[1,0]','[1,0]','[2,0]'],['2','[0,1]','[0,1]','[0,1]']])+'<p>這是指定權重的教學例，略去位置編碼且沒有訓練。一般模型的投影不是單位矩陣。</p>'),
   sec(8,'完整算例二：內積與縮放','<p>q₁·k₁＝1×1＋0×0＝1；q₁·k₂＝1×0＋0×1＝0。另一列同樣計算，QK<sup>T</sup> 得到單位矩陣；除以 √2 後：</p>'+matrix(r.scores)+'<p>內積是學到的表示空間中的匹配分數，不直接等同人類對語意的判斷。</p>'),
   sec(9,'完整算例三：Softmax 如何產生權重？',eq('A_{ij}=\\frac{e^{S_{ij}}}{\\sum_{\\ell=1}^{n}e^{S_{i\\ell}}}','同一 Query 的分數取指數，再除以該列總和')+'<p>i 為 Query 位置，j、ℓ 為 Key 位置；e 約為 2.71828，上標表示指數。第一列 e<sup>0.70711</sup>≈2.02811，e<sup>0</sup>＝1；總和約 3.02811，權重約為 '+f(a)+' 與 '+f(b)+'。</p>'+matrix(r.A)+'<p>分數為 0 不表示權重為 0，因為 e<sup>0</sup>＝1。實作可先減去該列最大分數，降低溢位風險，且不改變 Softmax 結果。</p>'),
   sec(10,'完整算例四：用權重聚合 Value','<p>第一個位置 o₁＝'+f(a)+'×[2,0]＋'+f(b)+'×[0,1]＝['+f(r.O[0][0])+','+f(r.O[0][1])+']。另一列用自己的權重，完整輸出為：</p>'+matrix(r.O)+'<p>每個位置得到結合可見上下文的新向量。它還不是中文詞語或最終答案，後續可接殘差、LayerNorm、FFN 及任務輸出頭。</p>'),
   sec(11,'為什麼除以 √dₖ？','<p>內積加總多個分量乘積，維度增加可能使分數尺度變大。在分量近似獨立、均值 0、變異 1 的假設下，內積變異隨 dₖ 成長；除以 √dₖ 有助控制尺度。</p><p>例如 Softmax([10,0])≈[0.99995,0.00005]，已非常尖銳，部分梯度也可能很小。縮放不是讓權重和變成 1；後者是 Softmax 的結果。上述分布假設是設計動機，不表示所有資料都嚴格符合。</p>'),
   sec(12,'因果遮罩：不能偷看尚未生成的內容','<p>兩個位置的加法遮罩 M＝[[0,−∞],[0,0]]，必須加在 Softmax 前。第一列變成 [0.70711,−∞]，權重為 [1,0]，輸出便是 [2,0]。第二個位置可讀取位置 1 與 2。</p>'+matrix(api.compute({causal:true}).A)+'<p>Softmax 後只把一項清零卻不重新正規化，不是同樣運算。Padding 遮罩則排除填補位置；若整列都被遮住，必須另外處理，不能當成正常 Softmax。</p>'),
   sec(13,'逐步互動：Query、尺度與遮罩',api.interactive()),
   sec(14,'Multi-Head：在不同表示空間建立關聯',eq('H_r=\\operatorname{Attention}(XW_r^Q,XW_r^K,XW_r^V),\\quad Y=\\operatorname{Concat}(H_1,\\ldots,H_h)W^O','各頭獨立投影與聚合，串接後映回模型維度')+'<p>h 是頭數，r 是頭編號。Hᵣ 尺寸 n×dᵥ，串接為 n×(h dᵥ)，WO 為 (h dᵥ)×d，Y 為 n×d。例如兩頭各輸出 2 欄，串接便是 4 欄。不同頭可能學到不同關聯，但不能保證某頭專門處理語法或情緒。</p>'),
   sec(15,'位置資訊與 Transformer 裡的角色','<p>僅依內容做全域 Self-Attention，不能單靠它區分相同詞元的排列。模型通常另加位置嵌入、相對位置或 RoPE；因果遮罩提供可見性限制，不等於所有位置資訊。</p>'+table(['元件','負責工作'],[['位置資訊','順序與相對位置'],['Attention','跨位置交換資訊'],['Residual','保留原表示並加入更新'],['LayerNorm','調整每個位置的特徵尺度'],['FFN','在各位置做非線性特徵轉換']])+'<p>Attention 是 Transformer 的子模組，不能用一個注意力公式取代整個架構。</p><button type="button" data-learn-keyword="d9t0">閱讀 Transformer 完整架構</button>'),
   sec(16,'應用、成本與常見誤解','<ul><li>可用於語言理解、序列表示、影像區塊或其他適當編碼的序列。</li><li>高權重不是因果證明、來源可靠性或答案正確率。</li><li>密集 Self-Attention 每頭分數矩陣有 n² 個元素。長度加倍，元素數變四倍，但整個模型耗時不必恰好四倍。</li><li>訓練能平行處理已知序列，不代表自回歸生成時能一次知道全部未來詞元。</li><li>局部、稀疏等變體會限制可見位置，不能全部當成全域兩兩互動。</li></ul>'),
   sec(17,'CPU Python：核對手算與因果遮罩','<p>使用 Python 標準函式庫，不需 GPU 或模型下載。先執行 causal=False，再改為 True，確認第一列權重變成 [1,0]、輸出變成 [2,0]。</p><pre><code class="language-python">'+esc(api.pyAttention)+'</code></pre>'),
   sec(18,'自我檢核與參考資料',[
    ['Q、K 與 V 各負責什麼？','Q 與 K 決定匹配分數及權重；V 提供被聚合內容。'],
    ['分數為零，權重也為零嗎？','不是。e⁰＝1；未被遮住的位置通常仍有正權重。'],
    ['Self 是否表示只能看自己？','不是，指 Q、K、V 來自同一序列；可見範圍另由遮罩等設計決定。'],
    ['本例第一個位置的輸出是多少？','無遮罩約 [1.33952,0.33024]；有因果遮罩時為 [2,0]。']
   ].map(([q,a])=>'<p><strong>'+esc(q)+'</strong></p><details><summary>展開答案與理由</summary><p>'+esc(a)+'</p></details>').join('')+'<p><a href="https://arxiv.org/abs/1706.03762" target="_blank" rel="noopener noreferrer">Attention Is All You Need 原始論文</a></p><p><a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.MultiheadAttention.html" target="_blank" rel="noopener noreferrer">PyTorch MultiheadAttention 官方文件</a></p>')
  ].join('')+'</div>';
 }
 keywordExample=function(t,p){return ids.has(t.id)?lesson(t):prior(t,p);};

 // Original V1.1 lesson, isolated in its own document to preserve interactive scripts and CSS.
 const qkvId='d9t-qkv', qkvTerm={id:qkvId,zh:'QKV 計算（查詢、鍵、值）',en:'QKV, Query Key Value, Q K V, Self-Attention Calculation',definition:'以三組可學習的投影矩陣產生 Q、K、V，再計算注意力權重與上下文輸出。',lessonId:51,domainId:9,domain:keywordCatalog.find(t=>t.id==='d9t2').domain};
 if(!keywordCatalog.some(t=>t.id===qkvId)){
  keywordCatalog.push(qkvTerm);
  curriculum.find(d=>d.id===9).terms.push(qkvTerm);
  const l=lessons.find(l=>l.id===51);if(l&&!l.termIds.includes(qkvId))l.termIds.push(qkvId);
  plainKeywordDefinitions[qkvId]='先用 Q 找 K，算出每個位置的權重，再加權組合 V。';
 }
 const qkvPrevious=keywordExample;
 keywordExample=function(t,p){
  const entry='<p><button type="button" data-learn-keyword="'+qkvId+'">QKV 完整計算與互動實驗（Bank / Money）</button></p>';
  if(t.id===qkvId)return '<section class="keyword-section transformer-chapter"><h2>QKV 完整計算與互動實驗</h2><p>原始教材 V1.1：可調整輸入 X 與三組權重矩陣，逐步觀察 Q、K、V、Softmax、因果遮罩與輸出。</p><p><a href="QKV_Self_Attention_V1_1.html" target="_blank" rel="noopener noreferrer">在新分頁開啟完整教材</a></p><iframe title="QKV 與自注意力機制互動教材" src="QKV_Self_Attention_V1_1.html" loading="lazy" style="width:100%;height:80vh;min-height:480px;border:1px solid #d9e3ed;border-radius:8px"></iframe></section>';
  return (['d9t0','d9t1','d9t2','d9t6','d9t7','d9t8'].includes(t.id)?entry:'')+qkvPrevious(t,p);
 };
 window.SelfAttentionLesson={ids,lesson};
})();

