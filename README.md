# TSP Solver (TypeScript Console)

TypeScriptのコンソール上で巡回セールスマン問題（TSP: Traveling Salesperson Problem）を解くサンプル実装です。  
都市数や求める精度に応じて、**厳密解（動的計画法 / bitDP）** と **近似解（最近傍法 + 2-opt法）** の2つのアルゴリズムを実装しています。

## 特徴

- **厳密解 (`solveTSPExact`)**: Held-Karpアルゴリズム（bitDP）により理論上の最短経路を探索します。
- **近似解 (`solveTSPApprox`)**: 最近傍法（Nearest Neighbor）で初期経路を生成し、2-opt法で経路の交差を解消して高速に改善します。
- **経路と計算時間の出力**: 訪問順ルート、総移動距離、実行時間（ms）をコンソールに表示します。

## 必要環境

- **Node.js**（v22.6 以降推奨。または `tsx` / `ts-node` などのTypeScript実行環境）

## 実行方法

`tsp.ts` と同じディレクトリで以下のいずれかのコマンドを実行します。

### 1. `tsx` を使う場合
```bash
npx tsx tsp.ts
```
2. Node.js v22.6 以降の標準機能を使う場合
node --experimental-strip-types tsp.ts
3. tsc でコンパイルしてから実行する場合
npx tsc tsp.ts --target es2022 --module commonjs --outDir dist
node dist/tsp.js

出力例
=== 厳密解 (bitDP / Held-Karp) ===
経路: 東京 -> 仙台 -> 金沢 -> 京都 -> 大阪 -> 神戸 -> 名古屋 -> 横浜 -> 東京
総移動距離: 15.8421
計算時間: 0.412 ms

=== 近似解 (最近傍法 + 2-opt) ===
経路: 東京 -> ... -> 東京
総移動距離: ...
計算時間: 0.085 ms
アルゴリズムの目安
手法 適した都市数 特徴
厳密解 (bitDP) 〜15〜18都市程度 必ず最適解が得られるが、都市数が増えるとメモリ・計算時間が急増する（時間計算量 O(N^2 \cdot 2^N)）
近似解 (最近傍法 + 2-opt) 数十〜数千都市 最適解と一致しない場合があるが、高速で実用的な解が得られる
カスタマイズ案
​実距離（km）への対応: calcDistance をハバーサイン公式やヒュベニの公式に置き換えることで、緯度・経度データから実際の距離を計算できます。
​メタヒューリスティクスの追加: 焼きなまし法（Simulated Annealing）や遺伝的アルゴリズム（GA）を追加すると、大規模データでの解の精度をさらに高められます。
​非対称TSPへの拡張: dist[i][j] と dist[j][i] を別々に定義することで、一方通行や移動コストの非対称性にも対応できます。
