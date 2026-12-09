## vite-plugin-vanjs

[![Coverage Status](https://coveralls.io/repos/github/thednp/vite-plugin-vanjs/badge.svg)](https://coveralls.io/github/thednp/vite-plugin-vanjs)
[![ci](https://github.com/thednp/vite-plugin-vanjs/actions/workflows/ci.yml/badge.svg)](https://github.com/thednp/vite-plugin-vanjs/actions/workflows/ci.yml)
[![NPM Version](https://img.shields.io/npm/v/vite-plugin-vanjs.svg)](https://www.npmjs.com/package/vite-plugin-vanjs)
[![NPM Downloads](https://img.shields.io/npm/dm/vite-plugin-vanjs.svg)](http://npm-stat.com/charts.html?package=vite-plugin-vanjs)

An async first mini meta-framework for [VanJS](https://vanjs.org/) developed around the awesome [vite](https://vite.dev) and tested with [vitest](https://vitest.dev). **Requires Vite 8+** (Rolldown-based).

The plugin comes with a set of modules to streamline your workflow:

- _**@vanjs/router**_ - one of the most important part of an application which allows you to split code and lazy load page like components with ease, handles both Server Side Rendering (SSR) and Client Side Rendering (CSR) and makes it really easy to work with;
- _**@vanjs/meta**_ - allows you to create metadata for your pages as well as load additional assets with ease;
- _**@vanjs/jsx**_ - enables JSX transformation with automatic namespace resolution;
- _**@vanjs/setup**_ - enables loading VanJS modules isomorphically;
- _**@vanjs/server**_ - provides various tools for Server Side Rendering (SSR);
- _**@vanjs/client**_ - provides various tools for Client Side Rendering (CSR).

### Install

```bash
npm install vite-plugin-vanjs@latest
```

```bash
pnpm add vite-plugin-vanjs@latest
```

```bash
bun add vite-plugin-vanjs@latest
```

```bash
vp add vite-plugin-vanjs@latest
```

### Wiki

For a complete guide on how to use the plugin, be sure to check the wiki:

- [Quickstart](https://github.com/thednp/vite-plugin-vanjs/wiki/Quickstart): the right place to get started;
- [Routing](https://github.com/thednp/vite-plugin-vanjs/wiki/Routing): a complete guide on how to configure routing;
- [Metadata](https://github.com/thednp/vite-plugin-vanjs/wiki/Metadata): the quick guide to help you manage your app meta tags;
- [JSX](https://github.com/thednp/vite-plugin-vanjs/wiki/JSX): a complete guide on how to use JSX transformation;
- [Isomorphism](https://github.com/thednp/vite-plugin-vanjs/wiki/Isomorphism): a quick guide on isomorphism in VanJS;
- [Hydration](https://github.com/thednp/vite-plugin-vanjs/wiki/Hydration): a quick note on how the plugin handles hydration;
- [About](https://github.com/thednp/vite-plugin-vanjs/wiki/About): some note on the project.

### Notes

- The plugin will automatically load the appropriate **Van** or **VanX** objects depending on the client/server environment with zero configuration needed. It uses the `mini-van-plate/shared` module to register the required `mini-van-plate/van-plate` on the server.
- Also in _development_ mode, the plugin will load the `van.debug.js` module to help you better troubleshoot your VanJS application. However JSX transformation is not compatible with the `van.debug.js` module.
- The plugin uses `vanjs-ext` along with `mini-van-plate` so you can have everything ready from the start.
- Kickstart your VanJS project with `npm create vanjs@latest`. Some starter templates feature this plugin and most essential tools.

### Credits

- [van-jsx](https://github.com/herudi/van-jsx) a simple Vanilla JSX implementation;
- [vanjs-jsx](https://github.com/vanjs-org/van/tree/main/addons/van_jsx) the official VanJS addon;
- [surplus](https://github.com/adamhaile/surplus/blob/master/index.d.ts) for Typescript definitions also used by SolidJS;
- [inferno](https://github.com/infernojs/inferno/blob/master/packages/inferno/src/core/types.ts) also for typescript definitions.

### License

Released under [MIT](LICENSE).
