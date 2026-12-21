import { Link } from 'react-router-dom'
import { SANDBOX, C, Callout, Code, H1, H2, Lead, Next, P } from '../kit'

export default function SdkReact() {
  return (
    <>
      <H1 kicker="Bibliotecas">React</H1>
      <Lead>
        O botão «Pagar com WazaPay» é o <Link to="/docs/botao">wazapay.js</Link>. Num componente React, carregue o script uma vez e monte o botão num efeito.
      </Lead>
      <Callout title="Guia de integração">
        Ainda não há um pacote WazaPay dedicado a React. Este guia usa o que já existe e funciona hoje.
      </Callout>
      <Callout kind="warn" title="Nenhuma chave no browser">
        O checkout cria-se no seu servidor, com a <C>sk_</C>. O browser só recebe o <C>id</C>.
      </Callout>

      <H2>Carregar o script</H2>
      <Code lang="html" title="index.html">{`<script src="${SANDBOX}/hosted/wazapay.js"></script>`}</Code>

      <H2>O botão</H2>
      <Code lang="node" title="PagarComWazaPay.tsx">{`import { useEffect, useId } from 'react';

declare global {
  interface Window { WazaPay: { button: (alvo: string, opcoes: object) => void } }
}

export function PagarComWazaPay({ onPaid }: { onPaid: (checkoutId: string) => void }) {
  const id = 'wazapay-' + useId().replace(/:/g, '');
  useEffect(() => {
    window.WazaPay.button('#' + id, {
      // Pede o checkout ao SEU servidor quando o cliente carrega no botão.
      checkoutId: () =>
        fetch('/api/checkout', { method: 'POST' })
          .then((r) => r.json())
          .then((r) => r.id),
      onPaid: (e: { checkoutId: string }) => onPaid(e.checkoutId),
    });
  }, [id]);
  return <div id={id} />;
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
