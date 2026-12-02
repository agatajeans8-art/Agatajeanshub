Modal for focused tasks (nova venda, ajustar estoque) and confirmations.
```jsx
<Dialog open={open} onClose={close} icon="package" title="Ajustar estoque" description="Legging Compressão Preta · SKU ALF-LEG-0231"
  footer={<><Button variant="secondary" onClick={close}>Cancelar</Button><Button onClick={save}>Salvar ajuste</Button></>}>
  <Input label="Quantidade" suffix="un" />
</Dialog>
```
