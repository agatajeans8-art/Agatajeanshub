Monthly/weekly comparison bars. Series order = chart tokens (forest first, lime second).
```jsx
<BarChart height={180} highlightIndex={8}
  series={[{key:'loja',label:'Loja física',color:'var(--chart-1)'},{key:'online',label:'E-commerce',color:'var(--chart-2)'}]}
  data={[{label:'Jan',loja:42,online:28}, …]} formatY={v=>v+'k'} />
```
