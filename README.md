# Smart Shopping Budget Optimizer

A browser-based 0/1 knapsack explorer. Add products with a price and a
user-assigned usefulness value, set a budget, and compare four approaches:
brute force, greedy, dynamic programming, and backtracking.

The exact methods find the best-value basket; greedy sorts by value-to-price
ratio and is faster, but is not guaranteed to find the optimum. The interface
shows each method's steps, time and space complexity, selected products, and
the algorithm comparison.

## Run locally

Open `index.html` in a browser. The app is static and needs no build step or
server-side dependencies.

## Publish with GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes the three site files
when changes reach `main`, or when manually started from the Actions tab.

1. Merge the project branch into `main`.
2. In the repository's **Settings → Pages**, choose **GitHub Actions** as the
   build and deployment source if Pages is not enabled yet.
3. Check the **Deploy static site to GitHub Pages** workflow in **Actions**.
   The job output contains the public URL; for this repository it is expected
   to be `https://angelpetricia25.github.io/DAA2026Project/`.
