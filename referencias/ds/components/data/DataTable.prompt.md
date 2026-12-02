Table for any list of records; put it inside a Card with title + filters.
```jsx
<DataTable selectable columns={[
  { key:'id', label:'Pedido', render:r=><span style={{font:'var(--type-data)'}}>{r.id}</span> },
  { key:'cliente', label:'Cliente', sortable:true },
  { key:'total', label:'Total', align:'right' },
  { key:'status', label:'Status', render:r=><Badge tone={r.tone}>{r.status}</Badge> },
]} rows={pedidos} />
```
Right-align money; IDs/SKUs in Space Grotesk; status as Badge.
