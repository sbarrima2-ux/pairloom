[![Pairloom](cover.svg)](https://sbarrima2-ux.github.io/pairloom/)

# Pairloom

Generate an observatory log and inspect the attention weights behind the next token.

**[Open demo ↗](https://sbarrima2-ux.github.io/pairloom/)** · [Sponsor this project](https://github.com/sbarrima2-ux/pairloom/issues/new?title=Sponsorship%20inquiry&body=I%20would%20like%20to%20support%20Pairloom.%20Please%20reply%20here.) · [Report a problem](https://github.com/sbarrima2-ux/pairloom/issues/new)

**[▶ Watch Pairloom in 60 seconds](https://sbarrima2-ux.github.io/pairloom/media/overview.mp4)** · [Download MP4](https://github.com/sbarrima2-ux/pairloom/raw/refs/heads/main/media/overview.mp4)

[![Play the narrated one-minute Pairloom walkthrough](media/overview.jpg)](https://sbarrima2-ux.github.io/pairloom/media/overview.mp4)

## Mini transformer

Run `python -m pip install torch numpy` in a virtual environment, then `python train.py`. The training script generates 720 synthetic observatory logs, reserves 80 for validation, learns 48 BPE merges on the remaining 640 and trains a one-block causal decoder with two attention heads, 16 hidden dimensions and a 24-token window. The exported int8 weights use a scale per matrix. The browser computes the same forward pass and displays the seed attention map and a greedy 22-token continuation. The loss curve describes the floating-point model. The test checks the exported prediction and attention against PyTorch. The model learns log patterns and has no astronomy knowledge.

**12,160 parameters · trained in PyTorch**. Runs on your device. No account or API key needed.

Select **Generate log** to run the example. Try another loads a second case.

## Quick mode

Training text. Edit the built-in example, then select **Train BPE**.

```text
banana bandana banana bandana
banana bread and banana bread
```

Copy or download the result. Share copies the demo URL without your input. Processing runs entirely in your browser.

## How it works

Choose up to 32 merges on 16,000 UTF-8 bytes. Brackets, backslashes and non-ASCII bytes appear in hex. ␣ marks a space and ↵ marks a newline.



## Develop

Serve this directory with `python3 -m http.server 8080`. The browser and tests share the same `analyze(input)` function in [engine.js](engine.js). Run `node test.js` and `node ai.test.mjs` with Node 22 or newer. No package installation or API key needed.

## Support

[Start a sponsorship conversation](https://github.com/sbarrima2-ux/pairloom/issues/new?title=Sponsorship%20inquiry&body=I%20would%20like%20to%20support%20Pairloom.%20Please%20reply%20here.) to help fund more test cases and accessibility improvements. Issues are public. Keep payment and contact details private.

## More tools

[PromptVeil](https://sbarrima2-ux.github.io/promptveil/) · [RowMint](https://sbarrima2-ux.github.io/rowmint/) · [Gatecheck](https://sbarrima2-ux.github.io/gatecheck/) · [SourceNest](https://sbarrima2-ux.github.io/sourcenest/)
