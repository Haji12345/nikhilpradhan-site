# Figure shapes

Only needed to change the figure's body or clothes. The website uses the finished files in `public/figure/data`.

- `src/` describes the four outfits as solid shapes. `node bake.mjs` turns them into `baked/<outfit>.js`; copy those to `public/figure/data/`.
- `tex/` holds the pictures on the props and the signs. They are packed into `public/figure/data/tex.js` as `self.__T`, a name-to-image list.
- `head.py` cuts the head out of the suit portrait.
