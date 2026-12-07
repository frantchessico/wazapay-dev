import { Link } from 'react-router-dom'
import { C, Callout, Code, H1, H2, Lead, Next, P, SITE } from '../kit'
import { NODE_SDK } from '../downloads'

export default function SdkNest() {
  return (
    <>
      <H1 kicker="Bibliotecas">NestJS</H1>
      <Lead>
        O <Link to="/docs/bibliotecas#node">SDK Node.js</Link> regista-se como um provider e injecta-se onde for preciso. O webhook precisa do corpo cru.
      </Lead>
      <Callout title="Guia de integração">
        Ainda não há um pacote WazaPay dedicado a NestJS. Este guia usa o que já existe e funciona hoje.
      </Callout>
      <Code lang="curl" title="Instalar">{`npm install ${SITE}${NODE_SDK.file}`}</Code>

      <H2>Registar o cliente</H2>
      <Code lang="node" title="wazapay.module.ts">{`import { Global, Module } from '@nestjs/common';
import { WazaPay } from '@wazapay/sdk';

@Global()
@Module({
  providers: [{ provide: WazaPay, useFactory: () => new WazaPay(process.env.WAZAPAY_SECRET_KEY!) }],
  exports: [WazaPay],
})
export class WazaPayModule {}`}</Code>

      <H2>Cobrar num serviço</H2>
      <Code lang="node" title="encomendas.service.ts">{`import { Injectable } from '@nestjs/common';
import { Money, WazaPay } from '@wazapay/sdk';

@Injectable()
export class EncomendasService {
  constructor(private readonly wazapay: WazaPay) {}

  async cobrar(orderId: string) {
    const checkout = await this.wazapay.checkouts.create({
      title: 'Camisola do Ferroviário',
      amount: Money.fromString('150.00'),
      metadata: { orderId },
    });
    return this.wazapay.checkouts.hostedUrl(checkout.id);
  }
}`}</Code>

      <H2>Webhook</H2>
      <P>
        Ligue <C>rawBody</C> ao criar a aplicação, para o controlador receber os bytes do pedido:
      </P>
      <Code lang="node" title="main.ts">{`const app = await NestFactory.create(AppModule, { rawBody: true });`}</Code>
      <Code lang="node" title="webhooks.controller.ts">{`import { BadRequestException, Controller, Headers, HttpCode, Post, Req } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { Webhook, SignatureVerificationError } from '@wazapay/sdk';

@Controller('webhooks/wazapay')
export class WebhooksController {
  @Post()
  @HttpCode(200)
  receber(@Req() req: RawBodyRequest<Request>, @Headers('wazapay-signature') assinatura: string) {
    let evento;
    try {
      evento = Webhook.verify(req.rawBody!, assinatura, process.env.WAZAPAY_WEBHOOK_SECRET!);
    } catch (erro) {
      if (erro instanceof SignatureVerificationError) throw new BadRequestException();
      throw erro;
    }
    if (evento.eventType === 'payment.succeeded') {
      // confira evento.data.amount e marque paga a encomenda evento.data.metadata.orderId
    }
  }
}`}</Code>
      <Callout kind="warn" title="400, não 500">
        Uma assinatura errada responde <C>400</C>. Um <C>500</C> faz a WazaPay repetir a entrega.
      </Callout>
      <Next to="/docs/webhooks">Receber eventos</Next>
    </>
  )
}
