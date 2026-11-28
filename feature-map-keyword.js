'use strict';
(() => {
 const id='d7t14',prior=keywordExample,term=keywordCatalog.find(t=>t.id===id);if(!term)return;
 term.definition='Feature Map（特徵圖）是神經網路某層在空間或序列位置上的特徵反應；CNN 中單一輸出通道通常是一張二維特徵圖，多個通道合成輸出張量。';
 plainKeywordDefinitions[id]='特徵圖記錄模型在不同位置對某組學得特徵的反應強度；不是原始圖片，也不一定是機率或能直接命名的物件。';
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const section=(n,title,body)=>'<section class="keyword-section transformer-chapter"><h2>'+n+'. '+esc(title)+'</h2>'+body+'</section>';
 const table=(heads,rows)=>'<div class="transformer-table"><table><thead><tr>'+heads.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const eq=(latex,reading)=>'<div class="transformer-equation">'+(window.katex?window.katex.renderToString(latex,{output:'mathml',displayMode:true,throwOnError:true,trust:false}):esc(reading))+'</div><p>'+esc(reading)+'</p>';
 function compute(reverse=false,bias=0){const X=Array.from({length:4},()=>reverse?[0,0,1,1]:[1,1,0,0]),K=[[1,-1],[1,-1]];
  const Z=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>bias+K.reduce((sum,row,u)=>sum+row.reduce((s,w,v)=>s+w*X[i+u][j+v],0),0)));
  return {X,K,Z,A:Z.map(r=>r.map(z=>Math.max(0,z)))};
 }
 function matrix(title,m){return '<div><h4>'+esc(title)+'</h4>'+table(m[0].map((_,j)=>'欄 '+j),m)+'</div>';}
 const grid=result=>'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:16px">'+matrix('輸入 X（4×4）',result.X)+matrix('核 K（2×2）',result.K)+matrix('激活前 Z（3×3）',result.Z)+matrix('ReLU 後 A（3×3）',result.A)+'</div>';
 function diagram(){return '<figure class="transformer-figure"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 230" role="img" aria-label="輸入的局部窗口與共享卷積核計算，結果經 ReLU 形成特徵圖"><g fill="#f3efff" stroke="#9279cf"><rect x="30" y="20" width="240" height="60" rx="10"/><rect x="330" y="20" width="240" height="60" rx="10"/><rect x="165" y="145" width="270" height="65" rx="10"/></g><g fill="#24334b" font-size="18" text-anchor="middle"><text x="150" y="47">輸入局部窗口 X</text><text x="150" y="69">逐位置滑動</text><text x="450" y="47">共享權重 K 與偏置 b</text><text x="450" y="69">逐格相乘後加總</text><text x="300" y="173">激活前反應 Z</text><text x="300" y="196">ReLU → 特徵圖 A</text></g><path d="M150 80V108H300V140M450 80V108H300" fill="none" stroke="#7764a3" stroke-width="2"/><path d="M294 131L300 141L306 131" fill="none" stroke="#7764a3" stroke-width="2"/></svg><figcaption>權重在各空間位置共用；訓練時學的是權重，前向運算產生的是特徵圖。</figcaption></figure>';}
 const python=`X = [[1, 1, 0, 0] for _ in range(4)]
K = [[1, -1], [1, -1]]
bias = 0
H, W = len(X), len(X[0])
kh, kw = len(K), len(K[0])
Z = []
for i in range(H - kh + 1):
    row = []
    for j in range(W - kw + 1):
        z = bias
        for u in range(kh):
            for v in range(kw):
                z += K[u][v] * X[i + u][j + v]
        row.append(z)
    Z.append(row)
A = [[max(0, z) for z in row] for row in Z]
print("Before ReLU:", Z)
print("Feature map:", A)
assert Z == [[0, 2, 0], [0, 2, 0], [0, 2, 0]]
# 單通道、步幅 1、無填補、膨脹率 1；核不翻轉，採深度學習常見互相關。`;
 keywordExample=function(t,p){if(t.id!==id)return prior(t,p);return '<div data-feature-map-lesson="d7t14">'+[
 section(1,'Feature Map 是什麼？','<p>特徵圖是模型對輸入的中間數值表示。CNN 的單一輸出通道可視為一張二維反應表，每格記錄某個局部區域經運算後的反應。多張特徵圖沿通道方向堆疊，形成整層輸出張量；有些文章也把整個張量統稱為 feature maps，閱讀時要確認語境。</p>'),
 section(2,'為什麼要從像素轉成特徵？','<p>原圖描述每個位置的亮度或顏色，卻未直接標示邊緣、紋理與結構。卷積利用局部窗口與共享權重，把像素轉為可供後續辨識的表示。淺層可能對局部變化有反應，較深層整合較大範圍，但不保證每個通道都對應一個可命名的物件。</p>'),
 section(3,'特徵圖如何形成？',diagram()+table(['步驟','做什麼','得到什麼'],[['選窗口','依步幅取出局部區域','對應的輸入數值'],['加權加總','對應元素相乘、跨核與輸入通道加總，再加偏置','一個激活前分數'],['滑動','把相同權重用在其他位置','整張激活前反應 Z'],['激活','例如逐格套用 ReLU','激活後表示 A']])+'<p>Feature map 可以指激活前或激活後表示，依文件習慣而定。以下明確把 Z 稱為激活前反應，把 A 稱為 ReLU 後特徵圖。</p>'),
 section(4,'先列清楚資料、權重與輸出',table(['項目','指定值'],[['X','4×4；四列均為 [1,1,0,0]'],['K','[[1,−1],[1,−1]]'],['Z、A','輸出均為 3×3，完整矩陣在下方互動區呈現']])+'<p>本例只有一個輸入通道、一個 2×2 核，步幅 1、無填補、膨脹率 1、偏置 b＝0。輸入左半邊為 1、右半邊為 0。核是人工指定的方向變化示例，不是訓練完成的影像辨識模型。</p>'),
 section(5,'逐格手算：一個數字怎麼來？',table(['輸出位置（索引從 0 起）','2×2 輸入窗口','加權加總（偏置為 0）','結果'],[['Z[0,0]','[[1,1],[1,1]]','1×1＋1×(−1)＋1×1＋1×(−1)','0'],['Z[0,1]','[[1,0],[1,0]]','1×1＋0×(−1)＋1×1＋0×(−1)','2'],['Z[0,2]','[[0,0],[0,0]]','0×1＋0×(−1)＋0×1＋0×(−1)','0']])+'<p>每一列的左右變化相同，所以三列結果都是 [0,2,0]。中間欄有較強反應，表示這組權重在該位置偵測到指定方向的局部變化；不是表示它有 200% 的辨識機率。</p>'),
 section(6,'單通道公式與每個符號',eq('Z_{i,j}=b+\\sum_{u=0}^{k_h-1}\\sum_{v=0}^{k_w-1}K_{u,v}X_{i+u,j+v},\\qquad A_{i,j}=\\max(0,Z_{i,j})','每個局部窗口逐格乘權重後加總，再加偏置並套用 ReLU')+table(['符號','意義'],[['X','單通道輸入矩陣'],['K','共享的核權重矩陣'],['i,j','輸出列、欄索引，從 0 起算'],['u,v','核內列、欄索引'],['k_h、k_w','核的高度與寬度'],['b','此輸出通道的共享偏置'],['Σ','依指定索引範圍加總'],['Z,A','激活前與 ReLU 後的表示']])+'<p>此式只適用本例的單通道、步幅 1、無填補、膨脹率 1 設定。核沒有翻轉，嚴格說是互相關；深度學習常把這種運算稱為卷積。</p>'),
 section(7,'RGB 三個通道為何可以產生一張圖？','<p>標準 groups＝1 的卷積中，一個輸出濾波器會跨全部輸入通道。RGB 有三個通道，因此一個 3×3 濾波器有 3×3×3＝27 個權重；先加總三個通道的局部反應，再加一個偏置，得到一個輸出通道。</p><p>若設定 16 個輸出濾波器，就有 16 張特徵圖。以含偏置計，參數量為 16×(3×3×3＋1)＝448。不是 16×3 張輸出；群組或深度可分離卷積則須使用不同的連接與參數規則。</p>'),
 section(8,'輸出尺寸如何計算？',eq('H_{out}=\\left\\lfloor\\frac{H_{in}+2p_h-d_h(k_h-1)-1}{s_h}+1\\right\\rfloor','輸出高度由輸入、每側填補、核大小、膨脹率及步幅共同決定；寬度同理')+table(['符號','意義'],[['H_in、H_out','輸入與輸出高度；寬度使用 W_in、W_out'],['p_h','上下各側填補量，假設兩側相同'],['d_h','垂直膨脹率；一般卷積為 1'],['k_h','核高度'],['s_h','垂直步幅，必須大於 0'],['⌊ ⌋','向下取整']])+'<p>本例 (4＋0−1×(2−1)−1)/1＋1＝3，因此輸出為 3×3。另一例 28×28 輸入、3×3 核、步幅 1、無填補得到 26×26；填補每側 1 時得到 28×28。若計算後沒有有效窗口，該配置不能形成此輸出。</p>'),
 section(9,'特徵圖、通道與整個張量',table(['量','意義','例子'],[['H×W','一張特徵圖的空間格數','26×26'],['C_out','輸出通道數／特徵圖數','16'],['N','批次中的樣本數','8'],['N×C_out×H×W','常見 NCHW 輸出張量排列','8×16×26×26']])+'<p>對每張影像而言有 16 張圖；批次共 8 張影像，整個張量有 8×16×26×26＝86,528 個數值。另一常見格式為 NHWC，通道擺放位置不同，必須查看框架與模型規格。</p>'),
 section(10,'動手觀察：方向、偏置與 ReLU','<p>先預測：把明暗方向反轉，中間欄的分數會變成多少？以下即時算例使用同一輸入規模與同一組核，只改所選條件。</p><div data-feature-map-demo><div class="transformer-controls"><label>輸入方向 <select data-feature-map-control="reverse"><option value="0">左亮右暗</option><option value="1">左暗右亮</option></select></label><label>偏置 b <input type="number" min="-2" max="2" step="1" value="0" data-feature-map-control="bias"></label></div><div data-feature-map-result aria-live="polite">'+grid(compute())+'</div></div><p>方向反轉且 b＝0 時，中間欄 Z＝−2，ReLU 後為 0；這個核不再產生正反應。改偏置會改變所有位置的分數，不代表邊緣本身移動了。</p>'),
 section(11,'特徵圖與感受野的關係','<p>特徵圖上的一格，對應到前面層或原圖的一個可影響區域，稱為感受野。多層局部運算可逐漸擴大理論感受野；輸出格數減少不代表原圖變小或每格只看一個像素。</p><p>兩層 3×3 卷積，步幅均為 1、膨脹率均為 1 時，第二層一格的理論感受野是 5×5，而非 6×6。這是可能影響範圍，不保證每個像素對數值的實際影響一樣大。</p>'),
 section(12,'不是原圖、注意力圖或機率圖','<p>特徵圖是模型中間表示；注意力圖通常記錄位置間的權重；分割機率圖是任務輸出的一種。它們都能畫成色塊，但數值意義不同。即使把特徵圖畫成熱圖，也不能直接把顏色解讀成模型關注原因或物件存在機率。</p><p>同一組權重對不同圖片會產生不同特徵圖；訓練時更新權重，推論時通常固定權重，但激活仍會隨輸入改變。</p>'),
 section(13,'可直接執行的 Python 驗證','<p>以下只用 Python 標準功能，不需要 GPU。會印出兩個 3×3 矩陣。反轉 X 的左右順序後，可先手算新結果，再修改原本的預期值斷言。</p><pre><code class="language-python">'+esc(python)+'</code></pre>'),
 section(14,'應用、限制與自我檢核','<p>特徵圖可供分類、物件偵測、分割或後續特徵融合使用。可視化有助觀察反應，但通道可能同時編碼多種因素，也可能對背景或雜訊敏感。不同圖片若各自用不同色階正規化，視覺上的亮度也不能直接跨圖比較。</p>'+table(['問題','答案'],[['一個 groups＝1 的 RGB 濾波器會輸出三張圖嗎？','不會，跨三個輸入通道加總後，形成一個輸出通道。'],['16 張特徵圖代表找到 16 種物件嗎？','不代表，通道數是模型配置，不是可命名物件數。'],['輸出數值 2 是 200% 機率嗎？','不是，本例只是加權反應。'],['推論時特徵圖固定不變嗎？','通常不會；權重可固定，特徵圖仍隨輸入變化。']])+'<div><button type="button" data-learn-keyword="d7t11">卷積</button><button type="button" data-learn-keyword="d7t15">通道</button><button type="button" data-learn-keyword="d7t18">感受野</button><button type="button" data-learn-keyword="d7t10">CNN</button></div>'),
 section(15,'參考資料','<p><a href="https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html" target="_blank" rel="noopener noreferrer">PyTorch：Conv2d 的通道、權重與輸出形狀</a></p>')
 ].join('')+'</div>';};
 document.addEventListener('input',event=>{
  const control=event.target.closest('[data-feature-map-control]');if(!control)return;const host=control.closest('[data-feature-map-demo]');if(!host)return;
  const bias=Number(host.querySelector('[data-feature-map-control="bias"]').value);if(!Number.isFinite(bias)||bias< -2||bias>2)return;
  host.querySelector('[data-feature-map-result]').innerHTML=grid(compute(host.querySelector('[data-feature-map-control="reverse"]').value==='1',bias));
 });
 window.FeatureMapLesson={id,compute,python};
})();
