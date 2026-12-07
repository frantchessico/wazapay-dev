import { Link } from 'react-router-dom'
import { C, Callout, Code, H1, H2, Lead, Next, P, SITE } from '../kit'
import { NODE_SDK } from '../downloads'

export default function SdkNext() {
  return (
    <>
      <H1 kicker="Bibliotecas">Next.js</H1>
      <Lead>
        Com o App Router, o checkout cria-se numa Server Action e o webhook é um Route Handler. Ambos usam o <Link to="/docs/bibliotecas#node">SDK Node.js</Link>.
      </Lead>
      <Callout title="Guia de integração">
        Ainda não há um pacote WazaPay dedicado a Next.js. Este guia usa o que já existe e funciona hoje.
      </Callout>
      <Code lang="curl" title="Instalar">{`npm install ${SITE}${NODE_SDK.file}`}</Code>
      <Callout kind="warn" title="Variáveis de ambiente">
        <C>WAZAPAY_SECRET_KEY</C> e <C>WAZAPAY_WEBHOOK_SECRET</C> só no servidor. Nunca com o prefixo <C>NEXT_PUBLIC_</C>.
      </Callout>

      <H2>O cliente</H2>
      <Code lang="node" title="lib/wazapay.ts">{`import 'server-only';
import { WazaPay } from '@wazapay/sdk';

export const wazapay = new WazaPay(process.env.WAZAPAY_SECRET_KEY!);`}</Code>

      <H2>Server Action</H2>
      <Code lang="node" title="app/actions.ts">{`'use server';
import { redirect } from 'next/navigation';
import { Money } from '@wazapay/sdk';
import { wazapay } from '@/lib/wazapay';

export async function pagar(formData: FormData) {
  const checkout = await wazapay.checkouts.create({
    title: 'Camisola do Ferroviário',
    amount: Money.fromString('150.00'),
    metadata: { orderId: String(formData.get('orderId')) },
  });
  redirect(wazapay.checkouts.hostedUrl(checkout.id));
}`}</Code>
      <Code lang="node" title="app/page.tsx">{`import { pagar } from './actions';

export default function Pagina() {
  return (
    <form action={pagar}>
      <input type="hidden" name="orderId" value="ENC-881" />
      <button type="submit">Pagar com WazaPay</button>
    </form>
  );
}`}</Code>

      <H2>Webhook</H2>
      <P>
        Leia o corpo com <C>await req.text()</C> antes de qualquer <C>req.json()</C>: a assinatura é sobre os bytes que chegaram.
      </P>
      <Code lang="node" title="app/api/webhooks/wazapay/route.ts">{`import { Webhook, SignatureVerificationError } from '@wazapay/sdk';

export async function POST(req: Request) {
  const corpo = await req.text();
  let evento;
  try {
    evento = Webhook.verify(corpo, req.headers.get('wazapay-signature'), process.env.WAZAPAY_WEBHOOK_SECRET!);
  } catch (erro) {
    if (erro instanceof SignatureVerificationError) return new Response(null, { status: 400 });
    throw erro;
  }
  if (evento.eventType === 'payment.succeeded') {
    // confira evento.data.amount e marque paga a encomenda evento.data.metadata.orderId
  }
  return new Response(null, { status: 200 });
}`}</Code>
      <Next to="/docs/webhooks">Receber eventos</Next>
    </>
  )
}
