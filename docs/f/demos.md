---
title: Demo patches
---

<script setup>
import { data as groups } from '../.vitepress/loaders/f-demos.data.js'
</script>

<div class="prose fnb f-wide">

# Demo patches

Max patches that put the `f_` modules to work, usually several at a time. You need Max 9+, [Vsynth](https://kevinkripper.com/vsynth/) and `f_` ([install guide](/f/guides/install.html)). Then open `f_Launch` from Max's Extras menu and pick the Demos tab, where one click opens a patch.

## Three kinds of picture

`f_` adds two kinds of signal to the usual picture. All three are textures on the same patch cords, so nothing stops you plugging one into another's inlet; what differs is what the channels mean.

| Kind | What each pixel holds | Red | Green | Blue |
|---|---|---|---|---|
| Texture | a color | red | green | blue |
| Vecfield | an arrow | how far right (0.5 is zero) | how far down (0.5 is zero) | not used |
| Tensor, outlet 0 | a line and its strength | across-strength | tilt (0.5 is none) | up-and-down strength |
| Tensor, outlet 1 | the same line, repacked | angle, doubled | angle, doubled | strength (alpha: how sure) |

The **Crossed wires** patch, under Start here, shows what happens when they are mixed up.

<div class="f-mirrors f-demos">
<div v-for="g in groups" :key="g.heading" class="f-group">
  <h3>{{ g.heading }}</h3>
  <ul class="f-list">
    <li v-for="d in g.demos" :key="d.file">
      <div class="f-head"><b>{{ d.name }}</b></div>
      <div class="f-sum">{{ d.desc }}</div>
      <div class="f-meta">
        <a :href="d.patcher">.maxpat</a>
        <template v-for="m in d.modules" :key="m.name">
          <a v-if="m.reference" :href="`/f/reference/${m.reference}.html`">{{ m.name }}</a>
          <span v-else>{{ m.name }}</span>
        </template>
      </div>
    </li>
  </ul>
</div>
</div>

</div>
