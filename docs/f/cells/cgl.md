<div class="prose f-prose">

# f_cgl, live

A complex Ginzburg-Landau generator: a field of swirling phase that never settles. The cell below
steps the NumPy mirror that `f_cgl`'s tests are written against, in your browser. It is not the Max
patch, and it is not claimed to match the patch bit for bit. For the idea and the module's status
see [the f_cgl note](/f/ideas/f_cgl.html).

<FCell id="cgl" />

- `c1` and `eps` pick the regime (`c3` is derived from them, clamped to [-3, 2]).
- `rate` is the time step per frame.
- Reseed starts again from new noise.

</div>
