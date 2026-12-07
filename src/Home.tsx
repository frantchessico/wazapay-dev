import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/Icon'
import { api, longDate, news } from './data'
import { usePageMeta } from './docs/DocsLayout'
import { API, PANEL } from './docs/kit'
import { LibGrid } from './docs/LibGrid'
import { highlight } from './docs/highlight'
import { Entry } from './Novidades'

const HERO = {
  curl: { label: 'cURL', lang: 'curl', code: `curl ${API}/ledger/v1/checkouts \\
  -H "Authorization: Bearer sk_test_…" \\
  -H "Content-Type: application/json" \\
  -d '{"title": "Camisola do Ferroviário",
       "amount": "150.00"}'` },
  node: { label: 'Node.js', lang: 'node', code: `import { WazaPay, Money } from '@wazapay/sdk';

const wazapay = new WazaPay(process.env.WAZAPAY_KEY);

const checkout = await wazapay.checkouts.create({
  title: 'Camisola do Ferroviário',
  amount: Money.fromString('150.00'),
  metadata: { orderId: 'ENC-881' },
});

res.redirect(wazapay.checkouts.hostedUrl(checkout.id));` },
  php: { label: 'PHP', lang: 'php', code: `$wazapay = new WazaPay\\Client('sk_test_…');

$checkout = $wazapay->checkouts->create([
    'title'    => 'Camisola do Ferroviário',
    'amount'   => WazaPay\\Money::fromString('150.00'),
    'metadata' => ['orderId' => 'ENC-881'],
]);` },
  go: { label: 'Go', lang: 'go', code: `corpo := strings.NewReader(\`{"title": "Camisola do Ferroviário", "amount": "150.00"}\`)

req, _ := http.NewRequest("POST", "${API}/ledger/v1/checkouts", corpo)
req.Header.Set("Authorization", "Bearer "+os.Getenv("WAZAPAY_SECRET_KEY"))
req.Header.Set("Content-Type", "application/json")

res, err := http.DefaultClient.Do(req)` },
} as const
type HeroLang = keyof typeof HERO

const BUILD: Array<{ title: string; text: string; code: string; to: string }> = [
  { title: 'Página de pagamento', text: 'Crie um checkout e mande o cliente para a página da WazaPay.', code: 'POST /ledger/v1/checkouts', to: '/docs/checkout' },
  { title: 'Botão no seu site', text: 'O wazapay.js abre o pagamento numa janela, sem sair do site.', code: 'wazapay.js', to: '/docs/botao' },
  { title: 'Links de pagamento', text: 'Um link para partilhar por WhatsApp ou SMS.', code: 'POST /ledger/v1/payment-links', to: '/docs/links' },
  { title: 'QR', text: 'QR fixo ou com valor, para o balcão ou a factura.', code: 'POST /ledger/v1/qr-codes', to: '/docs/qr' },
  { title: 'Códigos de pagamento', text: 'Código curto que o cliente escreve na app.', code: 'POST /ledger/v1/payment-codes', to: '/docs/codigos' },
  { title: 'Cobrança directa', text: 'Cobrar directamente um número M-Pesa, e-Mola ou mKesh.', code: 'POST /ledger/v1/deposits', to: '/docs/cobranca-directa' },
  { title: 'Subscrições', text: 'Cobrança mensal ou anual, com a WazaPay a cobrar por si.', code: 'POST /ledger/v1/subscription-checkouts', to: '/docs/subscricoes' },
  { title: 'Reembolsos', text: 'Devolver um pagamento, todo ou em parte.', code: 'POST /ledger/v1/payment-intents/{id}/refunds', to: '/docs/reembolsos' },
  { title: 'Webhooks', text: 'Saber, no seu servidor, que um pagamento entrou.', code: 'POST /ledger/v1/webhook-subscriptions', to: '/docs/webhooks' },
]
const TEST_NUMBERS = [
  ['84 000 0000', <>Paga logo: <code className="dx-inline">payment.succeeded</code>.</>],
  ['84 000 0006', <>O cliente recusa no telemóvel: <code className="dx-inline">payment.failed</code>.</>],
  ['84 000 0003', 'Nunca responde: fica pendente até expirar.'],
  ['84 000 0007', 'Saldo insuficiente na carteira móvel: recusado.'],
  ['84 000 0009', 'Demora uns segundos e depois paga.'],
] as const
const EVENTS = [
  ['payment.succeeded', 'Pagamento confirmado'],
  ['payment.failed', 'Pagamento recusado ou cancelado'],
  ['payment.refunded', 'Pagamento reembolsado (total ou parcial)'],
  ['subscription.activated', 'Subscrição paga: dar acesso'],
  ['subscription.canceled', 'Subscrição terminada: tirar acesso'],
]
const WEBHOOK = `import { Webhook } from '@wazapay/sdk';

app.post('/webhooks/wazapay', raw, (req, res) => {
  const evento = Webhook.verify(
    req.body,  // Buffer, nunca o JSON
    req.headers['wazapay-signature'],
    process.env.WAZAPAY_WEBHOOK_SECRET,
  );
  if (evento.eventType === 'payment.succeeded')
    despachar(evento);
  res.status(200).end();
});`
export function Home() {
  usePageMeta('WazaPay Developers — receba pagamentos em Moçambique')
  const [lang, setLang] = useState<HeroLang>('curl')
  const latest = news.find((p) => p.id === 'api-v1')?.releases[0]
  return (
    <main id="conteudo" className="wd-home">
      <div className="wd-lime">
        <section className="wd-in wd-tictac">
          <div className="wd-tictac__words" role="img" aria-label="Tic. Tac.">
            <span>Tic<i className="wd-dot" /></span>
            <span>Tac<i className="wd-dot wd-dot--cream" /></span>
          </div>
          <div className="wd-tictac__foot">
            <div className="wd-tictac__left">
              <h1>Receba pagamentos em Moçambique com uma só integração.</h1>
              <p>Com WazaPay, é Tic-Tac!</p>
            </div>
            <div className="wd-tictac__right">
              <p>Checkouts, links, QR e códigos de pagamento. Carteira WazaPay, M-Pesa, e-Mola e mKesh.</p>
              <div className="wd-row">
                <Link to="/docs/inicio-rapido" className="wd-btn wd-btn--ink">Começar em 5 minutos <Icon name="arrow" size={18} /></Link>
                <Link to="/referencia" className="wd-btn wd-btn--inkline">Ver a referência da API</Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="wd-in wd-hero">
        <div className="wd-hero__text">
          <div className="wd-kicker">API WazaPay · v{api.version}</div>
          <h2 className="wd-h2">Um pedido. Um link para pagar.</h2>
          <p className="wd-hero__lead">Crie um checkout no seu servidor e mande o cliente para a página de pagamento da WazaPay. Ele paga sem instalar nada.</p>
          <p className="wd-small">As chaves <code>sk_test_</code> funcionam logo que regista o negócio. Nenhum dinheiro se move em teste.</p>
        </div>
        <div className="wd-hero__code">
          <div className="wd-term">
            <div className="wd-term__tabs" role="tablist" aria-label="Linguagem">
              {(Object.keys(HERO) as HeroLang[]).map((k) => (
                <button key={k} type="button" role="tab" aria-selected={k === lang} onClick={() => setLang(k)}>{HERO[k].label}</button>
              ))}
            </div>
            <pre><code>{highlight(HERO[lang].code, HERO[lang].lang)}</code></pre>
            <div className="wd-term__out"><span>201</span> {'{ "hostedUrl": "…/hosted/checkout/93dd…" }'}</div>
          </div>
        </div>
      </section>

      <section className="wd-band">
        <div className="wd-in wd-sec">
          <h2 className="wd-h2">Do zero ao primeiro pagamento</h2>
          <ol className="wd-tiles wd-tiles--3">
            {[
              ['Crie a conta de negócio', 'No painel Negócios, com o seu número e o código por SMS.'],
              ['Gere uma chave de teste', <>Em Programadores, com o modo teste ligado. As <code className="dx-inline">sk_test_</code> nunca movem dinheiro real.</>],
              ['Crie o primeiro checkout', <>Um pedido com o título e o valor. Confirme a encomenda pelo webhook; depois troque para <code className="dx-inline">sk_live_</code>.</>],
            ].map(([t, d], i) => (
              <li key={i} className="wd-tile">
                <span className="wd-tile__n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wd-in wd-sec">
        <div className="wd-sec__head">
          <h2 className="wd-h2">O que pode construir</h2>
          <p>Cada forma de cobrar é um pedido à mesma API, com a mesma chave.</p>
        </div>
        <div className="wd-tiles wd-tiles--auto">
          {BUILD.map((b) => (
            <Link key={b.title} to={b.to} className="wd-tile wd-tile--link">
              <span className="wd-tile__t">{b.title}</span>
              <span className="wd-tile__d">{b.text}</span>
              <span className="wd-tile__c">{b.code}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wd-band">
        <div className="wd-in wd-sec wd-two">
          <div className="wd-two__text">
            <div className="wd-kicker">Modo de teste</div>
            <h2 className="wd-h2">Teste cada desfecho antes de cobrar a sério</h2>
            <p>Na página de pagamento de um checkout de teste, os últimos dígitos do número escolhem o que acontece.</p>
            <Link to="/docs/testes" className="wd-link">Ler sobre o modo de teste <Icon name="arrow" size={18} /></Link>
          </div>
          <div className="wd-two__side dx-table">
            <table>
              <thead><tr><th scope="col">Número</th><th scope="col">O que acontece</th></tr></thead>
              <tbody>{TEST_NUMBERS.map(([n, t]) => <tr key={n}><td><code className="wd-mono">{n}</code></td><td>{t}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="wd-in wd-sec wd-two">
        <div className="wd-two__text">
          <h2 className="wd-h2">Webhooks</h2>
          <p>O cliente voltar à loja não prova que pagou. Confirme cada encomenda com um webhook assinado, e guarde o <code className="dx-inline">id</code> do evento: o mesmo pode chegar duas vezes.</p>
          <ul className="wd-events">
            {EVENTS.map(([n, t]) => <li key={n}><code>{n}</code><span>{t}</span></li>)}
          </ul>
          <Link to="/docs/webhooks" className="wd-link">Guia dos webhooks <Icon name="arrow" size={18} /></Link>
        </div>
        <div className="wd-two__side">
          <div className="wd-term wd-term--flat">
            <div className="wd-term__bar">webhook.js</div>
            <pre><code>{highlight(WEBHOOK, 'node')}</code></pre>
          </div>
        </div>
      </section>

      <section className="wd-band" id="sdks">
        <div className="wd-in wd-sec">
          <div className="wd-sec__head">
            <h2 className="wd-h2">Bibliotecas e plugins</h2>
            <p>SDKs para Node.js e PHP, plugin para WooCommerce, e guias para Go, Next.js, NestJS, React e Angular.</p>
          </div>
          <LibGrid />
          <Link to="/docs/bibliotecas" className="wd-link">Como instalar e usar <Icon name="arrow" size={18} /></Link>
        </div>
      </section>

      {latest ? (
        <section className="wd-in wd-sec" id="novidades">
          <div className="wd-sec__row">
            <h2 className="wd-h2">Novidades da API</h2>
            <Link to="/novidades" className="wd-link">Ver todas <Icon name="arrow" size={18} /></Link>
          </div>
          <article className="wd-release">
            <header><span className="wd-release__v">{latest.version}</span><span className="wd-release__d">{longDate(latest.date)}</span></header>
            <ul>{latest.entries.slice(0, 3).map((e, i) => <Entry key={i} {...e} />)}</ul>
          </article>
        </section>
      ) : null}

      <section className="wd-cta">
        <div className="wd-in wd-cta__in">
          <h2>Comece em teste hoje. Passe a produção quando o negócio for verificado.</h2>
          <a href={`${PANEL}/programadores`} className="wd-btn wd-btn--dark">Obter chave de teste <Icon name="arrow" size={18} /></a>
        </div>
      </section>
    </main>
  )
}
