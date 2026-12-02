Trend over time; one series only — use BarChart to compare series.
```jsx
<AreaChart height={180} data={[12,18,15,22,28,24,31]} labels={['Seg','Ter','Qua','Qui','Sex','Sáb','Dom']} formatY={v=>v+'k'} formatValue={v=>'R$ '+v+' mil'} highlightIndex={4} />
```
