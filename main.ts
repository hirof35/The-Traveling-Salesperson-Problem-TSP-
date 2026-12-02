interface City {
  name: string;
  x: number;
  y: number;
}

interface TSPResult {
  route: City[];
  totalDistance: number;
}

// 2都市間のユークリッド距離を計算
function calcDistance(a: City, b: City): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// 距離行列を事前計算
function createDistanceMatrix(cities: City[]): number[][] {
  const n = cities.length;
  const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      dist[i][j] = calcDistance(cities[i], cities[j]);
    }
  }
  return dist;
}

/**
 * 1. 動的計画法 (Held-Karpアルゴリズム / bitDP)
 * 厳密な最短経路を求めます（都市数 15〜18 程度までが現実的）
 * 時間計算量: O(N^2 * 2^N)
 */
function solveTSPExact(cities: City[]): TSPResult {
  const n = cities.length;
  const dist = createDistanceMatrix(cities);
  const VISITED_ALL = (1 << n) - 1;

  // dp[mask][i] = 訪問済み集合がmaskで、現在都市iにいるときの最小距離
  const dp: number[][] = Array.from({ length: 1 << n }, () =>
    Array(n).fill(Infinity)
  );
  // 経路復元用テーブル
  const parent: number[][] = Array.from({ length: 1 << n }, () =>
    Array(n).fill(-1)
  );

  // 都市0からスタート
  dp[1][0] = 0;

  for (let mask = 1; mask <= VISITED_ALL; mask++) {
    for (let u = 0; u < n; u++) {
      if ((mask & (1 << u)) === 0 || dp[mask][u] === Infinity) continue;

      for (let v = 0; v < n; v++) {
        if ((mask & (1 << v)) !== 0) continue; // 訪問済みはスキップ

        const nextMask = mask | (1 << v);
        const newDist = dp[mask][u] + dist[u][v];
        if (newDist < dp[nextMask][v]) {
          dp[nextMask][v] = newDist;
          parent[nextMask][v] = u;
        }
      }
    }
  }

  // 全都市訪問後、都市0に戻る最小コストを探索
  let minTotalDist = Infinity;
  let lastCity = -1;
  for (let i = 1; i < n; i++) {
    const total = dp[VISITED_ALL][i] + dist[i][0];
    if (total < minTotalDist) {
      minTotalDist = total;
      lastCity = i;
    }
  }

  // 経路復元
  const routeIndices: number[] = [0];
  let currMask = VISITED_ALL;
  let currCity = lastCity;

  while (currCity !== 0 && currCity !== -1) {
    routeIndices.push(currCity);
    const prevCity = parent[currMask][currCity];
    currMask ^= 1 << currCity;
    currCity = prevCity;
  }
  routeIndices.push(0);
  routeIndices.reverse();

  return {
    route: routeIndices.map((idx) => cities[idx]),
    totalDistance: minTotalDist,
  };
}

/**
 * 2. 最近傍法 (Nearest Neighbor) + 2-opt法 (局所探索)
 * 都市数が多い場合に高速に精度の高い近似解を求めます
 */
function solveTSPApprox(cities: City[]): TSPResult {
  const n = cities.length;
  const dist = createDistanceMatrix(cities);

  // --- Step 1: 最近傍法で初期経路を生成 ---
  const visited = Array(n).fill(false);
  const tour: number[] = [0];
  visited[0] = true;

  for (let step = 1; step < n; step++) {
    const last = tour[tour.length - 1];
    let nearest = -1;
    let minDist = Infinity;

    for (let next = 0; next < n; next++) {
      if (!visited[next] && dist[last][next] < minDist) {
        minDist = dist[last][next];
        nearest = next;
      }
    }
    visited[nearest] = true;
    tour.push(nearest);
  }
  tour.push(0); // スタート地点に戻る

  // --- Step 2: 2-opt法で経路の交差を解消して改善 ---
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        // 現在の辺: (tour[i-1], tour[i]) と (tour[j], tour[j+1])
        // 繋ぎ変え後: (tour[i-1], tour[j]) と (tour[i], tour[j+1])
        const before =
          dist[tour[i - 1]][tour[i]] + dist[tour[j]][tour[j + 1]];
        const after =
          dist[tour[i - 1]][tour[j]] + dist[tour[i]][tour[j + 1]];

        if (after < before - 1e-9) {
          // 区間 [i, j] を反転
          const reversed = tour.slice(i, j + 1).reverse();
          tour.splice(i, j - i + 1, ...reversed);
          improved = true;
        }
      }
    }
  }

  let totalDistance = 0;
  for (let i = 0; i < tour.length - 1; i++) {
    totalDistance += dist[tour[i]][tour[i + 1]];
  }

  return {
    route: tour.map((idx) => cities[idx]),
    totalDistance,
  };
}

// ==========================================
// 実行サンプル
// ==========================================
const cities: City[] = [
  { name: "東京", x: 139.69, y: 35.68 },
  { name: "横浜", x: 139.63, y: 35.44 },
  { name: "名古屋", x: 136.90, y: 35.18 },
  { name: "京都", x: 135.76, y: 35.01 },
  { name: "大阪", x: 135.50, y: 34.69 },
  { name: "神戸", x: 135.19, y: 34.69 },
  { name: "金沢", x: 136.65, y: 36.56 },
  { name: "仙台", x: 140.87, y: 38.26 },
];

function printResult(title: string, result: TSPResult, timeMs: number) {
  console.log(`\n=== ${title} ===`);
  console.log(`経路: ${result.route.map((c) => c.name).join(" -> ")}`);
  console.log(`総移動距離: ${result.totalDistance.toFixed(4)}`);
  console.log(`計算時間: ${timeMs.toFixed(3)} ms`);
}

// 1. 厳密解の実行
const t1 = performance.now();
const exactResult = solveTSPExact(cities);
const t2 = performance.now();
printResult("厳密解 (bitDP / Held-Karp)", exactResult, t2 - t1);

// 2. 近似解の実行
const t3 = performance.now();
const approxResult = solveTSPApprox(cities);
const t4 = performance.now();
printResult("近似解 (最近傍法 + 2-opt)", approxResult, t4 - t3);
