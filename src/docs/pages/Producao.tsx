import { Link } from 'react-router-dom'
import { C, Callout, H1, H2, Lead, Next, P, PANEL } from '../kit'

const CHECK: Array<[string, React.ReactNode]> = [
  ['O negócio está activo', <>No painel, o negócio aparece como aprovado. Um negócio suspenso não abre as chaves <C>sk_live_</C>.</>],
  ['Chave real no servidor', <>Crie a <C>sk_live_</C> com o modo de teste desligado e ponha-a na variável de ambiente de produção. Nunca no código nem no browser.</>],
  ['Endereço de produção', <>As chamadas reais vão para <C>api.wazapay.co.mz</C> (teste é <C>sandbox.wazapay.co.mz</C>); cada host só aceita chaves do seu modo. Com um SDK o endereço vem da chave e não mexe no código; em HTTP direto, troque-o.</>],
  ['Webhook real', <>Crie o endereço de produção com o modo de teste desligado (os webhooks de teste não recebem eventos reais) e use o segredo <C>whsec_</C> dele.</>],
  ['A encomenda só se dá por paga com o webhook', <>Nunca pelo regresso ao <C>redirectUrl</C> nem pelo <C>onPaid</C> do botão.</>],
  ['Confere o valor e a moeda', <>Antes de despachar, <C>data.amount</C> é o total da encomenda.</>],
  ['Deduplica', <>Guarda o <C>id</C> de cada evento tratado e ignora repetições.</>],
  ['Verifica a assinatura sobre o corpo cru', <>E responde <C>400</C> quando não confere.</>],
  ['Usa Idempotency-Key', <>Uma por encomenda (um UUID guardado com ela), para poder repetir um pedido sem resposta sem cobrar duas vezes.</>],
  ['Trata pending como «a decorrer»', <>Um pagamento por confirmar pode estar a acontecer no telemóvel do cliente. Não volte a cobrar.</>],
  ['Mostrou o estado ao cliente', <>A página de «obrigado» consulta o estado no seu servidor em vez de assumir que pagou.</>],
]

export default function Producao() {
  return (
    <>
      <H1 kicker="Para produção">Ir para produção</H1>
      <Lead>
        O código de teste e o de produção são quase o mesmo: mudam a chave, o endereço (de <C>sandbox.wazapay.co.mz</C> para <C>api.wazapay.co.mz</C>) e o
        segredo do webhook. Com um SDK o endereço vem da chave, por isso basta trocar a chave e o segredo. Antes de trocar, confirme esta lista.
      </Lead>
      <H2>Lista de verificação</H2>
      <ol className="dx-list">
        {CHECK.map(([t, d]) => (
          <li key={t}>
            <strong>{t}.</strong> {d}
          </li>
        ))}
      </ol>
      <Callout kind="warn" title="Meios de pagamento em produção">
        Na página real o cliente paga com a app WazaPay (QR no computador) e com o cartão WazaPay. O M-Pesa real aparece quando a WazaPay o ligar para o seu
        negócio — em teste, o M-Pesa é simulado.
      </Callout>
      <H2>Depois de ligar</H2>
      <P>
        Siga os pagamentos em <a href={`${PANEL}/pagamentos`}>Pagamentos</a> e as entregas dos webhooks em{' '}
        <a href={`${PANEL}/programadores/webhooks`}>Programadores › Webhooks</a>. Se uma chave escapar, revogue-a no painel (deixa de funcionar logo) e crie
        outra.
      </P>
      <Next to="/docs/erros">Erros e como tratá-los</Next>
      <P>
        Dúvidas? Comece por <Link to="/docs/testes">testar cada desfecho</Link> em modo de teste.
      </P>
    </>
  )
}
