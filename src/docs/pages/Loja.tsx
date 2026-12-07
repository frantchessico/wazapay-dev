import { H1, H2, Lead, Next, P } from '../kit'
import { OpList } from '../api'

export default function Loja() {
  return (
    <>
      <H1 kicker="O seu negócio">Loja e catálogo</H1>
      <Lead>Produtos, páginas de venda, stock, cupões e a montra pública da loja, pela mesma chave.</Lead>
      <H2>Catálogo do negócio</H2>
      <OpList tag="Catálogo do negócio" />
      <H2>Loja</H2>
      <P>A montra, as variantes, o stock, os cupões e as encomendas.</P>
      <OpList tag="Loja" />
      <Next to="/docs/saldo">Saldo e levantamentos</Next>
    </>
  )
}
