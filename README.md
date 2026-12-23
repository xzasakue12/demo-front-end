# WAVEFORM — Interactive 3D Headphone Studio

[![Deploy](https://github.com/xzasakue12/demo-front-end/actions/workflows/deploy.yml/badge.svg)](https://github.com/xzasakue12/demo-front-end/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-111111?logo=githubpages&logoColor=white)](https://xzasakue12.github.io/demo-front-end/?motion=on)
![three.js](https://img.shields.io/badge/three.js-0.180-000000?logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)

A cinematic front-end showcase: an obsidian-luxury product landing page where a procedural 3D headphone model emerges from darkness, separates layer by layer as you scroll, zooms into the 40 mm titanium driver with living acoustic waves, and reassembles into a live 4-finish 3D color configurator followed by an editorial mock collection.

> **Demo only.** Products and prices are samples. There is no real ordering or payment.

**[Open the live demo →](https://xzasakue12.github.io/demo-front-end/?motion=on)**

| Hero | Exploded view | 3D Configurator | Collection |
| --- | --- | --- | --- |
| ![Hero with the 3D model](docs/screenshots/hero.jpg) | ![Ear cup separated into numbered layers](docs/screenshots/exploded-view.jpg) | ![Live 3D finish configurator](docs/screenshots/configurator.jpg) | ![Obsidian mock collection with filters and slide-over bag](docs/screenshots/shop.jpg) |

## Features

- **Scroll-driven 3D storytelling:** scroll to emerge Pulse One from darkness, explode the ear cup into 5 numbered layers (`01–05`), zoom into the 40 mm driver with continuous animated sound waves and spec counters, then reassemble. Scrolling up rewinds smoothly.
- **Live 3D finish configurator:** switch Pulse One in real time across 4 anodized finishes (**Graphite Black**, **Titanium Silver**, **Champagne Gold**, **Midnight Cobalt**) with smooth material & shader transitions synced directly to the cart.
- **Pointer-driven lighting & micro-interactions:** subtle hover tilt on the 3D headphones, cursor-following studio spotlight and brushed-metal reflections, plus magnetic CTA buttons (all respecting reduced motion).
- **Controls & accessibility:** Play / Pause guided tour, drag or arrow keys to rotate, tap any part label to inspect details, reduced-motion step slider (`?motion=on` override), and a WebGL 2 still-image fallback.
- **Obsidian collection & slide-over bag:** cohesive dark showroom with type filters, price sorting, product detail drawer, and a slide-over demo bag (`1–99` per item, preserving the selected Pulse One finish) saved in `localStorage`.
- **Tested and deployed by CI:** the scroll timeline is unit-tested across 5 screen sizes; GitHub Actions tests, builds, and publishes to GitHub Pages.

## Tech stack

| Area | Tools |
| --- | --- |
| 3D | three.js (WebGL 2), procedural geometry, custom brushed-metal GLSL shader |
| UI | HTML, CSS, vanilla JavaScript (ES modules) |
| Build | esbuild (bundles the 3D scene) |
| Tests | Node.js built-in test runner |
| CI/CD | GitHub Actions → GitHub Pages |

## Project structure

```text
demo-front-end/
├── src/
│   ├── index.html          # Page shell, story sections, 3D configurator and collection markup
│   ├── styles/             # style.css · parts.css · cinema.css
│   ├── scripts/            # shop.js (catalog, finish-aware slide-over bag) · cinema.js (ambience, magnetic CTAs)
│   └── three/              # 3D scene, bundled into scripts/model.js
│       ├── parts.js        # Renderer, scroll/pointer/drag input, living waves, part labels, configurator
│       ├── headphones.js   # Procedural headphone model, cursor-reactive metal shader, 4 live finishes
│       └── timeline.js     # Pure function: scroll progress → pose
├── public/                 # Copied as-is: product images, three.js licence
├── tests/                  # timeline.test.mjs
├── tools/
│   ├── build.mjs           # Builds dist/ (copy + esbuild bundle)
│   └── serve.mjs           # Zero-dependency local preview server
├── docs/screenshots/       # Images used in this README
└── .github/workflows/      # deploy.yml: test → build → GitHub Pages
```

## ภาษาไทย (สรุป)

เว็บร้านหูฟังจำลองสไตล์มืดหรู (Obsidian Luxury) พร้อมโมเดล 3 มิติจาก `three.js` ที่ค่อยๆ โผล่จากความมืด แยกชิ้นส่วนพร้อมเลขกำกับ `01–05` ซูมเข้าไดรเวอร์คู่คลื่นเสียงที่เคลื่อนไหวต่อเนื่อง และประกอบกลับเข้าสู่หน้าปรับแต่งสี 3 มิติสด 4 สี (**Graphite Black**, **Titanium Silver**, **Champagne Gold**, **Midnight Cobalt**) รองรับการเอียงและสะท้อนแสงตามเมาส์ ปุ่มแม่เหล็ก คอลเลกชันโทนดำ และตะกร้าสไลด์ที่จำสีและรายการไว้ในเครื่อง **ไม่มีการชำระเงินหรือจัดส่งจริง** สินค้าและราคาเป็นข้อมูลตัวอย่าง

## Credits

- **three.js** (MIT): see [`public/THREE-LICENSE.txt`](public/THREE-LICENSE.txt). esbuild (MIT) is used at build time only.
- **Pulse One:** generated product image (`pulse.webp`) and a procedural 3D model. The model demonstrates the design and is not an engineering drawing of a real product.
- **Product photos** from [Unsplash](https://unsplash.com/license), files in `public/images/`:
  - `0.jpg`: https://images.unsplash.com/photo-1546435770-a3e426bf472b
  - `2.jpg`: https://images.unsplash.com/photo-1583394838336-acd977736f90
  - `3.jpg`: https://images.unsplash.com/photo-1484704849700-f032a568e944
  - `4.jpg`: https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46
  - `5.jpg`: https://images.unsplash.com/photo-1545127398-14699f92334b
