// Solution 1
const sum_to_n_a = (n: number) => {
  let sum = 0;
  for (let i = 0; i <= n; i++) {
    sum += i;
  }
  return sum;
};

// Solution 2
const sum_to_n_b = (n: number) =>
  Array.from<number, number>({ length: n }, (_, k) => k).reduce((acc, curr) => (acc += curr), 0);

// Solution 3
const sum_to_n_c = (n: number) => (n * (n + 1)) / 2;
