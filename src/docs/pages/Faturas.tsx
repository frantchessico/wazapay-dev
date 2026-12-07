import { Link } from 'react-router-dom'
import { C, H1, H2, Lead, Next, P } from '../kit'
import { OpList } from '../api'

export default function Faturas() {
  return (
    <>
      <H1 kicker="Subscrições e faturas">Faturas</H1>
      <Lead>Crie uma fatura, envie-a ao cliente e receba o pagamento por um link que abre a app ou a página de pagamento.</Lead>
      <H2>O ciclo de uma fatura</H2>
      <P>
        Uma fatura é emitida, pode ser lembrada, e termina paga, anulada ou reembolsada. Cada passo sai como um{' '}
        <Link to="/docs/eventos">evento</Link> <C>invoice.*</C> para o seu webhook.
      </P>
      <H2>Operações</H2>
      <P>Todas as operações de faturação, com os campos de cada uma na referência:</P>
      <OpList tag="Faturação" />
      <Next to="/docs/loja">Loja e catálogo</Next>
    </>
  )
}
