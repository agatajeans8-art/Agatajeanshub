Dashboard panel: white, 16px radius, hairline border; header = title + right-side control.
```jsx
<Card title="Pedidos recentes" action={<Select variant="pill" options={['Este mês','Hoje']} />}>
  …
</Card>
<Card variant="frost" title="Meta do trimestre">…</Card>
```
Use frost/lime-frost only for showcase/marketing panels, never for data grids.
