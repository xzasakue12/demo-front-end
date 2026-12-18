# WAVEFORM — Interactive 3D Headphone Store

[![Deploy](https://github.com/xzasakue12/demo-front-end/actions/workflows/deploy.yml/badge.svg)](https://github.com/xzasakue12/demo-front-end/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-111111?logo=githubpages&logoColor=white)](https://xzasakue12.github.io/demo-front-end/?motion=on)
![three.js](https://img.shields.io/badge/three.js-0.180-000000?logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)

A front-end showcase: a product landing page where a procedural 3D headphone model comes apart layer by layer as you scroll, zooms into the driver and reassembles, followed by a small mock shop.

> **Demo only.** Products and prices are samples. There is no real ordering or payment.

**[Open the live demo →](https://xzasakue12.github.io/demo-front-end/?motion=on)**

| Hero | Exploded view | Shop |
| --- | --- | --- |
| ![Hero with the 3D model](docs/screenshots/hero.jpg) | ![Ear cup separated into labelled layers](docs/screenshots/exploded-view.jpg) | ![Mock shop with filters and cart](docs/screenshots/shop.jpg) |

## Features

- **Scroll-driven 3D:** scroll to explode the ear cup, zoom into the 40 mm driver, then reassemble. Scrolling up rewinds.
- **Controls:** Play / Pause, drag or arrow keys to rotate, and tap a part name to read about it.
- **Accessible motion:** when the system asks for reduced motion, the page starts with Motion off and a step slider. Add `?motion=on` to the URL to force motion on.
- **Fallback:** a still image replaces the 3D scene when WebGL 2 is not available.
- **Mock shop:** filter by type, sort by price, product dialog, and a cart (1–99 per item) saved in `localStorage`.
- **Tested and deployed by CI:** the scroll timeline is unit-tested on 5 screen sizes; GitHub Actions tests, builds and publishes to GitHub Pages.

## Tech stack

| Area | Tools |
| --- | --- |
| 3D | three.js (WebGL 2), procedural geometry |
| UI | HTML, CSS, vanilla JavaScript (ES modules) |
| Build | esbuild (bundles the 3D scene) |
| Tests | Node.js built-in test runner |
| CI/CD | GitHub Actions → GitHub Pages |

## Project structure

```text
demo-front-end/
├── src/
│   ├── index.html          # Page shell, story sections and shop markup
│   ├── styles/             # style.css · parts.css · cinema.css
│   ├── scripts/            # shop.js (catalog, cart) · cinema.js (optional ambience)
│   └── three/              # 3D scene, bundled into scripts/model.js
│       ├── parts.js        # Renderer, scroll/drag input, part labels (entry point)
│       ├── headphones.js   # Procedural headphone model
│       └── timeline.js     # Pure function: scroll progress → pose
├── public/                 # Copied as-is: product images, three.js licence
├── tests/                  # timeline.test.mjs
├── tools/
│   ├── build.mjs           # Builds dist/ (copy + esbuild bundle)
│   └── serve.mjs           # Zero-dependency local preview server
├── docs/screenshots/       # Images used in this README
└── .github/workflows/      # deploy.yml: test → build → GitHub Pages
```

## Getting started

Requires Node.js 22 or newer.

```bash
npm ci          # install three.js and esbuild
npm test        # run the timeline tests
npm start       # build dist/ and preview at http://localhost:4173/
```

Other scripts: `npm run build` (build only) and `npm run preview` (serve an existing `dist/`; set `PORT` to change the port).

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: install, test, build, then publish `dist/` to GitHub Pages.

## ภาษาไทย (สรุป)

เว็บร้านหูฟังจำลอง โมเดล 3 มิติ (three.js) แยกชิ้นและประกอบกลับตามการเลื่อนหน้า มีตัวกรอง เรียงราคา และตะกร้าที่จำไว้ในเครื่อง **ไม่มีการชำระเงินจริง** สินค้าและราคาเป็นข้อมูลตัวอย่าง รันในเครื่องด้วย `npm ci` แล้ว `npm start` จากนั้นเปิด http://localhost:4173/

## Credits

- **three.js** (MIT): see [`public/THREE-LICENSE.txt`](public/THREE-LICENSE.txt). esbuild (MIT) is used at build time only.
- **Pulse One:** generated product image (`pulse.webp`) and a procedural 3D model. The model demonstrates the design and is not an engineering drawing of a real product.
- **Product photos** from [Unsplash](https://unsplash.com/license), files in `public/images/`:
  - `0.jpg`: https://images.unsplash.com/photo-1546435770-a3e426bf472b
  - `2.jpg`: https://images.unsplash.com/photo-1583394838336-acd977736f90
  - `3.jpg`: https://images.unsplash.com/photo-1484704849700-f032a568e944
  - `4.jpg`: https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46
  - `5.jpg`: https://images.unsplash.com/photo-1545127398-14699f92334b
