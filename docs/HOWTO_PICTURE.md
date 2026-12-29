# The picture (`js/cinema.js`, global `CN`)
It works by itself in every film and every staged scene. The comment at the top of `cinema.js` is the reference: grades, `CN.set`, `CN.frame`, `CN.two`, `CN.group`, `CN.move`, `CN.dutch`, `CN.cut`.
- In a film shot: `size:'close'`, `on:'L'`, `mv:'push'`, `tilt:.5`, `cut:'whip'`. `cn:'raw'` leaves your own numbers alone.
- In a stage direction: `['cam',kind,a,b,{size,on,mv,tilt,cut,f,d}]`.
- `CN.hist` lists the shots so far. `cnMeasure()` says how far the eyes are from the golden line.
- A tilt needs a reason: threat, drink, dread or a lie.
