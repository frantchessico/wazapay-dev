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
      <P>Depois disso a entrega fica como falhada, e pode repeti-la à mão. O endereço não é desligado por falhar.</P>
      <ul className="dx-list">
        <li>Só <C>200</C> a <C>299</C> contam como entregue. Um redireccionamento (<C>301</C>, <C>302</C>) não é seguido: registe o endereço final.</li>
        <li>O <C>id</C> do evento é o mesmo em todas as tentativas; <C>createdAt</C> muda a cada uma.</li>
        <li>
          Os avisos podem chegar repetidos, fora de ordem e ao mesmo tempo. Deduplique pelo <C>id</C> e ordene por <C>occurredAt</C>. Ver{' '}
          <Link to="/docs/webhooks#tratar-cada-evento-uma-vez">Tratar cada evento uma vez</Link>.
        </li>
      </ul>

      <H2>Gerir os endereços</H2>
      <Table
        head={['Para', 'Pedido']}
        rows={[
          ['Registar um endereço', <><C>POST /ledger/v1/webhook-subscriptions</C> com <C>url</C> e <C>events</C>. A resposta traz o <C>signingSecret</C>, uma única vez.</>],
          ['Listar', <><C>GET /ledger/v1/webhook-subscriptions</C> (<C>?status=active</C>, <C>disabled</C> ou <C>all</C>).</>],
          ['Desligar', <><C>DELETE /ledger/v1/webhook-subscriptions/{'{id}'}</C>. O endereço deixa de receber e fica no histórico.</>],
          ['Enviar um aviso de teste', <><C>POST /ledger/v1/webhook-subscriptions/{'{id}'}/test</C> envia <C>webhook.test</C>.</>],
          ['Repetir uma entrega', <><C>POST /ledger/v1/webhook-subscriptions/deliveries/{'{deliveryId}'}/retry</C>.</>],
        ]}
      />
      <P>O endereço tem de ser <C>https</C>, público e absoluto. São recusados <C>http://</C>, <C>localhost</C>, nomes internos e IPs privados.</P>

      <H2 id="trocar-o-segredo-ou-o-endereco">Trocar o segredo ou o endereço</H2>
      <P>
        Um endereço registado não se edita, e o segredo não se roda no lugar. Para mudar o endereço, os eventos ou o segredo, registe um novo e desligue o
        antigo:
      </P>
      <ol className="dx-list">
        <li>Registe o endereço novo (pode ser o mesmo <C>url</C>). Recebe um <C>whsec_</C> novo.</li>
        <li>Ponha o seu servidor a aceitar os dois segredos: verifique com o novo e, se falhar, com o antigo.</li>
        <li>Desligue o endereço antigo. Enquanto os dois estiveram ligados, cada evento chegou duas vezes, com o mesmo <C>id</C>: a deduplicação trata disso.</li>
        <li>Retire o segredo antigo do servidor.</li>
      </ol>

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
          ['O histórico mostra 301 ou 302', 'O endereço registado redirecciona. Registe o endereço final.'],
          ['O registo do endereço é recusado', <>O endereço não é <C>https</C> público.</>],
          ['Sem resposta em 5 segundos', 'O tratamento é lento: guarde o evento, responda 200 e trate depois.'],
        ]}
      />
      <Next to="/docs/subscricoes">Subscrições na sua app</Next>
    </>
  )
}
