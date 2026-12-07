import { Link } from 'react-router-dom'
import { C, H1, H2, Lead, Next, P, PANEL, Table } from '../kit'
import { OpList } from '../api'

export default function Entregas() {
  return (
    <>
      <H1 kicker="Webhooks">Entregas e diagnóstico</H1>
      <Lead>Quando um aviso não chega, o histórico diz o que a WazaPay enviou e o que o seu servidor respondeu.</Lead>

      <H2>Tentativas</H2>
      <P>
        Uma resposta <C>2xx</C> é uma entrega. Qualquer outra coisa (erro, sem resposta em 5 segundos) faz a WazaPay repetir, em 8 tentativas:
      </P>
      <ol className="wd-tries">
        {['na hora', '1 min', '5 min', '30 min', '2 h', '6 h', '12 h', '24 h'].map((t, i) => (
          <li key={t}><span>{i + 1}.ª</span><b>{t}</b></li>
        ))}
      </ol>
      <P>Depois disso a entrega fica como falhada, e pode repeti-la à mão.</P>

      <H2>O histórico</H2>
      <P>
        No <a href={`${PANEL}/programadores/webhooks`}>painel, em Programadores › Webhooks</a>, cada entrega mostra o código HTTP que o seu servidor devolveu.
        Pela API:
      </P>
      <OpList tag="Webhooks" />

      <H2>Se a verificação falha</H2>
      <Table
        head={['Sintoma', 'Causa provável']}
        rows={[
          ['A assinatura nunca confere', <>O corpo foi transformado em JSON antes de verificar: use os bytes crus. Ver <Link to="/docs/webhooks">Receber eventos</Link>.</>],
          ['Confere em teste, falha em produção', <>O segredo <C>whsec_…</C> é de cada endereço, e os endereços são por modo: o de teste não serve em real.</>],
          ['O aviso é recusado por ser velho', 'O relógio do servidor está desviado mais de 5 minutos.'],
          ['O mesmo evento chega duas vezes', <>É uma repetição: deduplique pelo <C>id</C> do evento.</>],
        ]}
      />
      <Next to="/docs/subscricoes">Subscrições na sua app</Next>
    </>
  )
}
