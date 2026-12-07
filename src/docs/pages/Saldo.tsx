import { C, Callout, H1, H2, Lead, Next, P } from '../kit'
import { OpList } from '../api'

export default function Saldo() {
  return (
    <>
      <H1 kicker="O seu negócio">Saldo e levantamentos</H1>
      <Lead>
        Leia o saldo, os pagamentos recebidos e os levantamentos com o escopo <C>settlement:read</C>.
      </Lead>
      <Callout kind="warn" title="Levantar é de pessoas, não de chaves">
        <C>settlement:write</C> e <C>payouts:write</C> nunca são dados a chaves. Mudar a conta de liquidação e levantar faz-se no painel, por uma pessoa da
        equipa, com PIN e código.
      </Callout>
      <H2>Operações de leitura</H2>
      <OpList tag="Dinheiro do negócio" methods={['GET']} />
      <P>
        Levantar para um banco responde <C>409 BANK_PAYOUTS_UNAVAILABLE</C> enquanto nenhum banco estiver ligado.
      </P>
      <H2>Câmbio</H2>
      <OpList tag="Câmbio" />
      <Next to="/docs/producao">Ir para produção</Next>
    </>
  )
}
