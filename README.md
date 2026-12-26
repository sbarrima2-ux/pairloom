[![Pairloom](cover.svg)](https://sbarrima2-ux.github.io/pairloom/)

# Pairloom

Watch byte-pair encoding merge frequent neighbors into reusable tokens.

**[Open demo ↗](https://sbarrima2-ux.github.io/pairloom/)** · [Sponsor this project](https://github.com/sbarrima2-ux/pairloom/issues/new?title=Sponsorship%20inquiry&body=I%20would%20like%20to%20support%20Pairloom.%20Please%20reply%20here.) · [Report a problem](https://github.com/sbarrima2-ux/pairloom/issues/new)

## Try it

Training text. Edit the built-in example, then select **Train BPE**.

```text
banana bandana banana bandana
banana bread and banana bread
```

Copy or download the result. Share copies the demo URL without your input. Processing runs entirely in your browser.

## How it works

Learns up to 12 merges on UTF-8 bytes. Non-ASCII bytes appear in hex. This demo covers the tokenizer stage only.



## Develop

Open `index.html` directly or serve the directory with `python3 -m http.server 8080`. The browser and tests share the same `analyze(input)` function in [engine.js](engine.js). Run `node test.js` with Node 22 or newer. No package installation or API key needed.

## Support

[Start a sponsorship conversation](https://github.com/sbarrima2-ux/pairloom/issues/new?title=Sponsorship%20inquiry&body=I%20would%20like%20to%20support%20Pairloom.%20Please%20reply%20here.) to help fund more test cases and accessibility improvements. Issues are public. Keep payment and contact details private.

## More tools

[PromptVeil](https://sbarrima2-ux.github.io/promptveil/) · [RowMint](https://sbarrima2-ux.github.io/rowmint/) · [Gatecheck](https://sbarrima2-ux.github.io/gatecheck/) · [SourceNest](https://sbarrima2-ux.github.io/sourcenest/)
