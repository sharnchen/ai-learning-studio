# 詞彙庫說明審查

- 檢查範圍：683 個詞條的定義、實際呈現內容、公式語法、段落與詞條連結。
- 本次補寫：42 個概念專屬的問題背景、原理、流程、符號、算例、限制及檢核。
- 定義修正：20 個詞條，包括特徵值／特徵向量、MLE、ReLU、子詞及通用影像處理概念。
- 全站呈現修正：先顯示本詞定義、情境及驗收，再明確標示共用實驗的適用範圍。
- 公式卡：50 組；保留既有詞條 ID、SVM／RNN 教材、Python 範例與八項既有互動元件。

## 發現及處理

1. 章節完整不代表概念解釋完整：將 42 個高風險詞條由共用機制改為專屬說明。
2. 特徵值與 PCA 混淆：新增 Av＝λv 的直接矩陣算例，說明負值與零值。
3. 分類指標分母不清楚：固定以垃圾郵件為陽性，逐筆解釋 TP／TN／FP／FN 來源，推導各比率。
4. 相近概念混用：區分正規化／標準化、模型檢查點／激活重計算、Self／Cross Attention、Agent 決策／真正工具執行。
5. 專案情境冒充通用定義：調整影像處理與硬體詞條，移除單一商品情境對定義的限制。

## 驗證

全詞條結構、公式排版、目錄錨點、相關詞條、未定義字樣及頁內相同 Python 區塊檢查；42 個新增說明另核對欄位與手算結果。

## 範圍界線

本次為全詞條定義與呈現篩查，加上 42 個專屬內容修訂。保留的其餘內容並非全部重寫成獨立長篇教材；結構測試通過不等於逐句數學證明或獨立專家審定。

## 核對來源

- Google Machine Learning Glossary：https://developers.google.com/machine-learning/glossary
- Google 分類指標：https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall
- scikit-learn 交叉驗證：https://scikit-learn.org/stable/modules/cross_validation.html
- PyTorch 神經網路層：https://docs.pytorch.org/docs/stable/nn.html
