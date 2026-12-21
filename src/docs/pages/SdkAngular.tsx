import { Link } from 'react-router-dom'
import { SANDBOX, C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

export default function SdkAngular() {
  return (
    <>
      <H1 kicker="Bibliotecas">Angular</H1>
      <Lead>
        O botão «Pagar com WazaPay» é o <Link to="/docs/botao">wazapay.js</Link>. Num componente Angular, carregue o script uma vez e monte o botão depois de a
        vista existir.
      </Lead>
      <Callout title="Guia de integração">
        Ainda não há um pacote WazaPay dedicado a Angular. Este guia usa o que já existe e funciona hoje.
      </Callout>
      <Callout kind="warn" title="Nenhuma chave no browser">
        O checkout cria-se no seu servidor, com a <C>sk_</C>. O browser só recebe o <C>id</C>.
      </Callout>

      <H2>Carregar o script</H2>
      <Code lang="html" title="src/index.html">{`<script src="${SANDBOX}/hosted/wazapay.js"></script>`}</Code>

      <H2>O botão</H2>
      <Code lang="node" title="pagar.component.ts">{`import { AfterViewInit, Component, EventEmitter, Output } from '@angular/core';

declare const WazaPay: { button: (alvo: string, opcoes: object) => void };

@Component({
  selector: 'app-pagar',
  standalone: true,
  template: '<div id="wazapay-pagar"></div>',
})
export class PagarComponent implements AfterViewInit {
  @Output() paid = new EventEmitter<string>();

  ngAfterViewInit() {
    WazaPay.button('#wazapay-pagar', {
      // Pede o checkout ao SEU servidor quando o cliente carrega no botão.
      checkoutId: () =>
        fetch('/api/checkout', { method: 'POST' })
          .then((r) => r.json())
          .then((r) => r.id),
      onPaid: (e: { checkoutId: string }) => this.paid.emit(e.checkoutId),
    });
  }
}`}</Code>
      <P>
        As opções do botão (<C>label</C>, <C>block</C>, <C>mode</C>, <C>onClose</C>, <C>onError</C>) estão em <Link to="/docs/botao#opcoes">Botão no seu site</Link>.
      </P>
      <Callout kind="warn" title="O onPaid não é a confirmação">
        É uma mensagem do browser. Dê a encomenda como paga só com o <Link to="/docs/webhooks">webhook</Link>, no servidor.
      </Callout>
      <Next to="/docs/botao">Botão no seu site</Next>
    </>
  )
}
