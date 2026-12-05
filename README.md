# EcoContext-Bird SAE demo

Explore saved model scores and environmental associations from the CSCE 689 project by Mayesh Mohapatra at Texas A&M University.

Open `index.html` directly in a browser, or run `python3 -m http.server 8000` here and visit `http://localhost:8000`. No build or external JavaScript libraries are required.

1. **Photo explorer.** Open five visual cases, including a snowy versus snow-free woodpecker pair, the snipe counterexample, and two vegetation pairs. Compare measured edits and blur maps, or inspect the exact snipe window that moved the feature outside Top-K.
2. **Encoder comparison.** Switch among BioCLIP 2, DINOv3, SigLIP 2, and MAE on the same two chickadee photos.
3. **Top-K.** Change K on the shrike’s 8,192 saved scores and inspect the resulting cutoff. The trained model uses K = 32.
4. **Depth explorer.** Switch the environmental target, region, and metric. Select a cell to see the actual held-out result.

For a GitHub Pages deployment, push the contents of this folder to a repository and select **Settings → Pages → Deploy from a branch**, then choose the branch and its root. The relative paths also work on a project subpath.

Photo credits and licensing are in [CREDITS.md](CREDITS.md). The original data and checkpoints are not needed to view these precomputed examples.
