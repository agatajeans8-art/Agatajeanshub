Single-choice radio; keep the selected value in the parent.
```jsx
const [m, setM] = React.useState('pix');
<Radio value="pix" checked={m==='pix'} onChange={setM} label="Pix" description="Aprovação imediata" />
<Radio value="cartao" checked={m==='cartao'} onChange={setM} label="Cartão de crédito" />
```
