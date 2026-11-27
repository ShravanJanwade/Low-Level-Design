import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/payment-flow';

/** The payment flow's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'request',
      name: 'PaymentRequest',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'orderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'currency', type: 'Currency', isFinal: true },
        { visibility: '-', name: 'card', type: 'String', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'payment',
      name: 'Payment',
      kind: 'record',
      x: 52,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'request', type: 'PaymentRequest', isFinal: true },
        { visibility: '-', name: 'provider', type: 'String', isFinal: true, since: 1 },
        { visibility: '-', name: 'state', type: 'PaymentState', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'status', params: '', returns: 'PaymentStatus' },
        { visibility: '+', name: 'moveTo', params: 'next', returns: 'Payment' },
      ],
    },
    {
      id: 'svc',
      name: 'PaymentService',
      kind: 'class',
      x: 112,
      y: 2,
      fields: [
        { visibility: '-', name: 'router', type: 'PaymentRouter', isFinal: true, since: 1 },
        { visibility: '-', name: 'paymentById', type: 'Map<String, Payment>', isFinal: true },
        { visibility: '-', name: 'paymentIdByKey', type: 'Map<String, String>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'authorize', params: 'request', returns: 'Payment' },
        { visibility: '+', name: 'authorize', params: 'key, request', returns: 'Payment', since: 2 },
        { visibility: '+', name: 'capture', params: 'paymentId, amountCents', returns: 'Payment' },
        { visibility: '+', name: 'refund', params: 'paymentId, amountCents', returns: 'Payment' },
        { visibility: '+', name: 'payment', params: 'paymentId', returns: 'Payment' },
      ],
    },
    {
      id: 'gw',
      name: 'PaymentGateway',
      kind: 'interface',
      x: 192,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'authorize', params: 'ref, request', returns: 'GatewayResult', isAbstract: true },
        { visibility: '+', name: 'capture', params: 'holdRef, cents', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'refund', params: 'holdRef, refundRef, cents', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'stateI',
      name: 'PaymentState',
      kind: 'interface',
      x: 52,
      y: 34,
      fields: [],
      methods: [
        { visibility: '+', name: 'status', params: '', returns: 'PaymentStatus', isAbstract: true },
        { visibility: '+', name: 'answer', params: 'result, cents', returns: 'PaymentState', since: 2 },
        { visibility: '+', name: 'capture', params: 'cents', returns: 'PaymentState' },
        { visibility: '+', name: 'refund', params: 'cents', returns: 'PaymentState' },
      ],
    },
    {
      id: 'authorized',
      name: 'AuthorizedState',
      kind: 'record',
      x: 2,
      y: 62,
      fields: [
        { visibility: '-', name: 'holdReference', type: 'String', isFinal: true },
        { visibility: '-', name: 'authorizedCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'capture', params: 'cents', returns: 'PaymentState' }],
    },
    {
      id: 'captured',
      name: 'CapturedState',
      kind: 'record',
      x: 52,
      y: 62,
      fields: [
        { visibility: '-', name: 'holdReference', type: 'String', isFinal: true },
        { visibility: '-', name: 'capturedCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'refundedCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'refund', params: 'cents', returns: 'PaymentState' }],
    },
    {
      id: 'pending',
      name: 'PendingState',
      kind: 'record',
      x: 104,
      y: 62,
      fields: [],
      methods: [{ visibility: '+', name: 'answer', params: 'result, cents', returns: 'PaymentState' }],
    },
    {
      id: 'router',
      name: 'PaymentRouter',
      kind: 'interface',
      x: 112,
      y: 40,
      fields: [],
      methods: [{ visibility: '+', name: 'providerFor', params: 'request', returns: 'String', isAbstract: true }],
    },
    {
      id: 'acmeGw',
      name: 'AcmePayGateway',
      kind: 'class',
      x: 176,
      y: 28,
      fields: [{ visibility: '-', name: 'acme', type: 'AcmePayApi', isFinal: true }],
      methods: [{ visibility: '+', name: 'authorize', params: 'ref, request', returns: 'GatewayResult' }],
    },
    {
      id: 'retrying',
      name: 'RetryingGateway',
      kind: 'class',
      x: 240,
      y: 28,
      fields: [
        { visibility: '-', name: 'inner', type: 'PaymentGateway', isFinal: true },
        { visibility: '-', name: 'maxAttempts', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'authorize', params: 'ref, request', returns: 'GatewayResult' }],
    },
    {
      id: 'acmeApi',
      name: 'AcmePayApi',
      kind: 'class',
      x: 176,
      y: 54,
      fields: [],
      methods: [
        { visibility: '+', name: 'hold', params: 'merchantRef, card, cents', returns: 'AcmeResponse' },
        { visibility: '+', name: 'settle', params: 'holdId, cents', returns: 'AcmeResponse' },
        { visibility: '+', name: 'giveBack', params: 'holdId, refundRef, cents', returns: 'AcmeResponse' },
      ],
    },
  ],
  relations: [
    { id: 'r-request', from: 'payment', to: 'request', kind: 'association', navigable: true, label: 'request', toMultiplicity: '1', field: 'request' },
    { id: 'r-payments', from: 'svc', to: 'payment', kind: 'association', navigable: true, label: 'paymentById', toMultiplicity: '0..*', field: 'paymentById' },
    { id: 'r-state', from: 'payment', to: 'stateI', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
    { id: 'r-authorized', from: 'authorized', to: 'stateI', kind: 'realization' },
    { id: 'r-captured', from: 'captured', to: 'stateI', kind: 'realization' },
    { id: 'r-gateway', from: 'svc', to: 'gw', kind: 'association', navigable: true, toMultiplicity: '1..*' },
    { id: 'r-router', from: 'svc', to: 'router', kind: 'association', navigable: true, label: 'router', toMultiplicity: '1', field: 'router' },
    { id: 'r-acme', from: 'acmeGw', to: 'gw', kind: 'realization' },
    { id: 'r-adaptee', from: 'acmeGw', to: 'acmeApi', kind: 'association', navigable: true, label: 'acme', toMultiplicity: '1', field: 'acme' },
    { id: 'r-pending', from: 'pending', to: 'stateI', kind: 'realization' },
    { id: 'r-retrying', from: 'retrying', to: 'gw', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: one provider. PaymentService records each Payment, and its PaymentState decides the moves: AuthorizedState can capture and CapturedState can refund, while DeclinedState and RefundedState allow nothing.',
      add: ['request', 'payment', 'svc', 'gw', 'stateI', 'authorized', 'captured', 'r-request', 'r-payments', 'r-state', 'r-authorized', 'r-captured', 'r-gateway'],
      focus: ['stateI', 'svc'],
    },
    {
      caption: "Part 2: several providers. AcmePayGateway adapts AcmePay's library to PaymentGateway, ExampleBankGateway does the same for the bank, and a PaymentRouter such as CurrencyRouter picks the provider.",
      add: ['router', 'acmeGw', 'acmeApi', 'r-router', 'r-acme', 'r-adaptee'],
      focus: ['acmeGw', 'router'],
    },
    {
      caption: 'Part 3: safe retries. Every payment starts as a PendingState, keys map to payment ids, and RetryingGateway wraps any gateway to ask again after a timeout.',
      add: ['pending', 'retrying', 'r-pending', 'r-retrying'],
      focus: ['pending', 'retrying', 'svc'],
    },
  ],
};

/** A keyed authorization whose first answer is lost, as the final solution runs it. */
const retrySequence: SequenceSpec = {
  participants: [
    { id: 'shop', label: 'checkout', kind: 'actor' },
    { id: 'svc', label: 'payments: PaymentService' },
    { id: 'retrying', label: 'gateway: RetryingGateway' },
    { id: 'acme', label: 'adapter: AcmePayGateway' },
    { id: 'api', label: 'AcmePayApi' },
  ],
  messages: [
    {
      from: 'shop',
      to: 'svc',
      label: 'authorize("order-C-300", request)',
      kind: 'sync',
      caption: 'The checkout sends the request with its idempotency key. The key is new, so the service records P2 as PENDING before any provider hears of it.',
    },
    {
      from: 'svc',
      to: 'retrying',
      label: 'authorize("P2", request)',
      kind: 'sync',
      caption: 'The router named AcmePay, so the service asks that gateway, always with the payment id as the reference.',
    },
    { from: 'retrying', to: 'acme', label: 'authorize("P2", request)', kind: 'sync', caption: 'RetryingGateway passes the call to the adapter it wraps.' },
    {
      from: 'acme',
      to: 'api',
      label: 'hold("P2", card, 4200)',
      kind: 'sync',
      caption: "The adapter speaks AcmePay's language: cents and a merchant reference. AcmePay holds the money, and then the answer is lost.",
    },
    {
      from: 'acme',
      to: 'retrying',
      label: 'GatewayTimeoutException',
      kind: 'return',
      caption: "The adapter turns AcmePay's own timeout into GatewayTimeoutException. Did the hold happen? Nobody on this side can know.",
    },
    { from: 'retrying', to: 'acme', label: 'authorize("P2", request)', kind: 'sync', caption: 'So RetryingGateway asks again, with exactly the same reference.' },
    {
      from: 'acme',
      to: 'api',
      label: 'hold("P2", card, 4200)',
      kind: 'sync',
      caption: 'AcmePay recognizes the reference P2 and returns its first answer instead of holding the money a second time.',
    },
    { from: 'retrying', to: 'svc', label: 'approved("ACME-2")', kind: 'return', caption: 'The approval comes back through both wrappers.' },
    {
      from: 'svc',
      to: 'shop',
      label: 'P2 AUTHORIZED',
      kind: 'return',
      caption: 'The PENDING state turns the answer into AUTHORIZED. If the checkout retries the key now, it gets this same payment back.',
    },
  ],
};

/** The payment's lifecycle, as the state classes allow it. */
const paymentStates: StateSpec = {
  states: [
    { id: 'pending', label: 'PENDING', x: 8, y: 10, description: 'Recorded before the provider is asked. The money may or may not be held yet.' },
    { id: 'authorized', label: 'AUTHORIZED', x: 50, y: 10, description: 'The provider holds the money under a hold reference. Nothing has been collected.' },
    { id: 'captured', label: 'CAPTURED', x: 92, y: 10, description: 'Some or all of the hold is collected. Refunds may give it back in parts.' },
    { id: 'declined', label: 'DECLINED', x: 8, y: 30, description: 'The provider refused the card. The reason is kept, and nothing more can happen.' },
    { id: 'refunded', label: 'REFUNDED', x: 92, y: 30, description: 'Everything captured has been given back. Nothing more can happen.' },
  ],
  initial: 'pending',
  initialAt: { x: 2, y: 12.5 },
  transitions: [
    { id: 't-approved', from: 'pending', to: 'authorized', event: 'provider answers', guard: 'approved', fromSide: 'right', toSide: 'left' },
    { id: 't-declined', from: 'pending', to: 'declined', event: 'provider answers', guard: 'declined', fromSide: 'bottom', toSide: 'top' },
    { id: 't-timeout', from: 'pending', to: 'pending', event: 'time out', action: 'ask again later' },
    { id: 't-capture', from: 'authorized', to: 'captured', event: 'capture', guard: 'up to the hold', fromSide: 'right', toSide: 'left' },
    { id: 't-refund-part', from: 'captured', to: 'captured', event: 'refund', guard: 'some left' },
    { id: 't-refund-all', from: 'captured', to: 'refunded', event: 'refund', guard: 'the rest', fromSide: 'bottom', toSide: 'top' },
  ],
  events: ['provider answers', 'time out', 'capture', 'refund'],
  rejections: {
    'pending:capture': 'The provider has not answered, so no money is known to be held: capture throws InvalidPaymentStateException.',
    'pending:refund': 'The provider has not answered, so there is nothing to give back: refund throws InvalidPaymentStateException.',
    'authorized:refund': 'Nothing has been collected yet, so there is nothing to give back. Capture first.',
    'captured:capture': 'This payment was captured once already. A second capture throws InvalidPaymentStateException, so money is never collected twice.',
    '*:provider answers': 'Only a PENDING payment is waiting for its provider. A key retried after the answer just returns the payment as recorded.',
    '*:time out': 'Only a call that is still waiting can time out, and the recorded payment does not change.',
    '*:capture': 'Only an AUTHORIZED payment holds money to collect: capture throws InvalidPaymentStateException.',
    '*:refund': 'Only a CAPTURED payment has money to give back: refund throws InvalidPaymentStateException.',
  },
  description:
    'A payment is recorded PENDING before any provider hears of it, so a timeout always leaves a record and an id to retry with. DECLINED and REFUNDED are final.',
};

const parts = [
  problemPart('payment-flow', 1, diagram, {
    requirement: 'Part 1: a shop authorizes a payment on a card, captures some or all of it when the order ships, and refunds it in parts.',
    brief: `Build \`PaymentService\` in \`paymentflow.service\`, and finish \`Payment\` in \`paymentflow.model\`: it is a [[record]] that still needs to say where it stands. \`PaymentRequest\`, \`PaymentStatus\`, \`GatewayResult\`, the two exceptions, the \`PaymentGateway\` interface and \`SimulatedGateway\`, a provider that declines only \`"card-declined"\`, are given. The tests call:

- \`new PaymentService(PaymentGateway gateway)\`.
- \`Payment authorize(PaymentRequest request)\` gives the payment the next id (\`"P1"\`, \`"P2"\` and so on, a declined one included) and calls \`gateway.authorize(paymentId, request)\`. Approved: \`AUTHORIZED\` for the full amount, keeping the hold reference. Declined: \`DECLINED\`, with the reason in \`declineReason()\`.
- \`Payment capture(String paymentId, long amountCents)\` collects 1 cent up to the authorized amount, once, through \`gateway.capture(holdReference, amount)\`. The payment becomes \`CAPTURED\`.
- \`Payment refund(String paymentId, long amountCents)\` gives back 1 cent up to what is left of the capture, through \`gateway.refund(holdReference, refundReference, amount)\`, where the refund references are \`"P1-R1"\`, \`"P1-R2"\` and so on. A partial refund keeps the payment \`CAPTURED\`; refunding the rest makes it \`REFUNDED\`.
- \`Payment payment(String paymentId)\` returns the payment as it stands now.

\`Payment\` answers \`status()\`, \`capturedCents()\`, \`refundedCents()\` and \`declineReason()\`. A move its status does not allow, such as capturing twice or refunding before capture, throws \`InvalidPaymentStateException\`; an amount out of range throws \`IllegalArgumentException\`; an unknown id throws \`PaymentNotFoundException\`. A refused call changes nothing and never reaches the gateway.`,
    hints: [
      'Each status allows different moves and remembers different numbers: an authorized payment knows how much is held, a captured one how much is captured and refunded, a declined one why. That is a sign the status could be an object, not just an enum.',
      'Try the [[state-pattern|State pattern]]: a `PaymentState` interface whose `capture` and `refund` refuse by default, and records such as `AuthorizedState(holdReference, authorizedCents)` that override the moves they allow and return the next state.',
      'In the service, ask the state for the next state first, so a bad move throws before the gateway is called; then call the gateway and store `payment.moveTo(next)`. Count refunds per payment for the references.',
    ],
    solutionNotes:
      'Each status is a small record that implements `PaymentState`, carries its own data and overrides only the moves it allows, so `CapturedState.refund` alone knows the refund limit. `Payment` is an immutable record that delegates to its state and is replaced on every move. The service asks the state first and the gateway second, so a refused move never reaches the provider.',
    openFirst: 'paymentflow/service/PaymentService.java',
  }),
  problemPart('payment-flow', 2, diagram, {
    requirement: "Part 2: the shop now uses two payment providers with different client libraries, and a routing rule picks the provider for each payment.",
    brief: `Two fake provider libraries are given in \`paymentflow.thirdparty\`, along with the \`PaymentRouter\` interface. \`AcmePayApi\` works in cents and answers every call with an \`AcmeResponse\` whose status is \`"APPROVED"\`, \`"DECLINED"\` or \`"OK"\`. \`ExampleBankApi\` takes amounts as decimal strings such as \`"12.34"\` with a currency code, and refuses a card by throwing the checked \`CardRefusedException\`.

- \`AcmePayGateway(AcmePayApi acme)\` adapts AcmePay to \`PaymentGateway\`: \`hold\` for authorize, \`settle\` for capture, \`giveBack\` for refund. An approved hold gives the hold id; a decline gives AcmePay's message.
- \`ExampleBankGateway(ExampleBankApi bank)\` adapts the bank: \`reserve\` for authorize, \`collect\` for capture, \`returnFunds\` for refund, with 1234 cents sent as \`"12.34"\` and 5 cents as \`"0.05"\`. A \`CardRefusedException\` becomes a decline with its reason.
- \`CurrencyRouter(Map<Currency, String> providerByCurrency, String fallbackProvider)\` names the provider for a request's currency, or the fallback. It copies the map.
- Replace the constructor with \`PaymentService(Map<String, PaymentGateway> gateways, PaymentRouter router)\`. \`authorize\` asks the router for a provider name, and the payment remembers it in \`provider()\`; \`capture\` and \`refund\` always go to that provider.

Throw \`IllegalArgumentException\` for an empty map of gateways, and \`IllegalStateException\` when the router names a provider with no gateway, before a payment id is used up. Both libraries remember the references they are given, so passing the payment id matters. A design check makes sure \`PaymentService\` names only the two interfaces, never an adapter or a library. The part 1 rules still hold.`,
    hints: [
      'An adapter implements the interface your code wants and translates every call into the library it wraps: names, units, answers and errors. Write `AcmePayGateway` first; it is a straight mapping.',
      'For the bank, `BigDecimal.valueOf(cents, 2).toPlainString()` turns cents into the decimal string, and a `try`/`catch` around `reserve` turns `CardRefusedException` into `GatewayResult.declined(refused.reason())`.',
      'Keep the gateways in a map by provider name. In `authorize`, look up the router\'s choice before taking an id, and store the name in the payment; in `capture` and `refund`, look up `payment.provider()` instead of asking the router again.',
    ],
    solutionNotes:
      'Each provider sits behind an adapter that translates names, units and errors into the one `PaymentGateway` interface, so the service never sees a library. The router is consulted once, at authorization, and the payment remembers its provider, because a capture or refund must go to whoever holds the money. Adding a provider is now one adapter and one line in `Main`.',
    openFirst: 'paymentflow/gateway/AcmePayGateway.java',
  }),
  problemPart('payment-flow', 3, diagram, {
    requirement: 'Part 3: responses get lost, so checkouts retry with idempotency keys and providers sometimes time out, and no retry may ever charge a card twice.',
    brief: `\`GatewayTimeoutException\`, \`IdempotencyKeyReusedException\` and a new status, \`PENDING\`, are given. Both libraries can now time out: \`AcmePayApi\` throws \`AcmeTimeoutException\` and \`ExampleBankApi\` throws \`BankTimeoutException\`, sometimes after the money has already moved. They remember every reference, so a repeated call answers with the first result and moves no money twice.

- Both adapters turn their library's timeout into \`GatewayTimeoutException\`.
- \`RetryingGateway(PaymentGateway inner, int maxAttempts)\` is a \`PaymentGateway\` that calls the one it wraps and, on \`GatewayTimeoutException\`, calls again with exactly the same arguments, up to \`maxAttempts\` calls in all; then it throws the last timeout. Declines and other errors are never retried. Throw \`IllegalArgumentException\` for fewer than one attempt.
- \`Payment authorize(String idempotencyKey, PaymentRequest request)\`: for a new key, record the payment as \`PENDING\` under the key before asking the provider, then make it \`AUTHORIZED\` or \`DECLINED\`. If the provider times out, the payment stays \`PENDING\` and the exception goes to the caller.
- The same key with an equal request returns the payment it made, asking the provider again under the same payment id only if it is still \`PENDING\`. The same key with a different request throws \`IdempotencyKeyReusedException\` and changes nothing.

\`authorize(request)\` without a key also records \`PENDING\` first, and is a new payment every time. A \`PENDING\` payment cannot be captured or refunded. The part 2 tests still apply.`,
    hints: [
      'A timeout does not mean the call failed: the provider may already hold the money. Retrying is safe only if the retry carries the same reference, so the payment id has to exist before the first call.',
      'Write `RetryingGateway` as a loop around the wrapped call that catches only `GatewayTimeoutException`, so each of the three gateway methods is a one-line call to it. In the adapters, wrap each library call in a `try`/`catch` that throws `GatewayTimeoutException` with the original as its cause.',
      'Keep a map from key to payment id. A new key: save a `Payment` in a pending state, put the key, then ask the provider and save the answer. A known key: compare `payment.request()` with the new request, and ask again only when the status is `PENDING`.',
    ],
    solutionNotes:
      'The service writes the payment down as `PENDING`, under its key, before any provider hears of it, so every retry, whether the checkout\'s or `RetryingGateway`\'s, carries the same payment id. The providers remember that reference, which turns a timeout after the work into a harmless repeat. `RetryingGateway` is a [[decorator-pattern|decorator]], so retries wrap any adapter without changing it, and `PendingState.answer` is the only way out of `PENDING`.',
    openFirst: 'paymentflow/service/PaymentService.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'payment-flow',
  number: 46,
  title: 'Payment flow',
  tier: 3,
  flagship: false,
  styles: ['CD', 'PM'],
  minutes: 60,
  prompt: 'Build the payment part of a shop: take a payment for an order, collect it when the order ships, and give money back on returns.',
  askTheInterviewer: [
    {
      q: 'What can happen to a payment after it is authorized?',
      answer: 'The shop captures some or all of the held money, usually when it ships, and may then refund parts of what it captured. A declined payment goes nowhere.',
      importance: 'mustAsk',
      why: 'This is the lifecycle: [[payment-authorization|authorization]] sets money aside and [[payment-capture|capture]] collects it. It fixes the states and which moves each one allows, which is where the [[state-pattern|State pattern]] fits.',
    },
    {
      q: 'How many payment providers are there, and do their libraries look alike?',
      answer: 'Two today, each with its own client library. One works in cents with response codes, the other in decimal strings with exceptions, and more providers will come.',
      importance: 'mustAsk',
      why: 'Each [[payment-gateway|payment provider]] ships its own library, and different libraries behind one interface is the [[adapter-pattern|Adapter pattern]]\'s job. "More will come" means the service must not know any of them.',
    },
    {
      q: 'How do we choose a provider for each payment?',
      answer: 'By currency for now: euros go to Example Bank, everything else to AcmePay. The rule will change.',
      importance: 'mustAsk',
      why: 'A rule that changes is a [[variation-point|variation point]], so it goes behind a `PaymentRouter` interface. Every later call must go back to the provider that holds the money.',
    },
    {
      q: 'What happens when a provider does not answer in time?',
      answer: 'Retry it. But a timeout does not mean it failed: the provider may already hold the money. Both providers remember the reference you send with each call.',
      importance: 'mustAsk',
      why: 'A timeout is an unknown outcome. Retrying is safe only with the same reference, so the payment id must exist before the first call.',
    },
    {
      q: 'Will clients retry their requests to us?',
      answer: 'Yes. A checkout that loses a response sends the same request again, with the same idempotency key.',
      importance: 'mustAsk',
      why: 'It calls for [[idempotency-key|idempotency keys]]: the service returns the first result instead of charging the card twice.',
    },
    {
      q: 'Can the shop capture less than it authorized, or refund in parts?',
      answer: 'Yes to both. One capture can take less than the hold, and refunds can come in parts up to what was captured.',
      importance: 'useful',
      why: 'It decides what each state remembers: the amount held, the amount captured and the total refunded.',
    },
    {
      q: 'What should happen to a declined card?',
      answer: "Record the payment as declined with the provider's reason, and never retry it.",
      importance: 'useful',
      why: 'A decline is an answer, not a failure. Retrying it would look like card testing to the provider, so only timeouts are retried.',
    },
    {
      q: 'How are amounts represented?',
      answer: "In cents. Each provider has its own format, and converting is your adapter's job.",
      importance: 'useful',
      why: 'Money stays in `long` cents everywhere in the service, and each adapter converts at the boundary.',
    },
    {
      q: 'Do we store card numbers?',
      answer: 'No. Treat the card as a token that the provider understands.',
      importance: 'useful',
      why: 'It keeps card security out of the round: the card is just a string passed through to the provider.',
    },
    {
      q: 'Do payments need to survive a restart?',
      answer: 'Not in this round. Keep them in memory.',
      importance: 'useful',
      why: 'It takes storage out of the round, though a real service would save the PENDING record before calling out.',
    },
    {
      q: 'Which colors should the checkout page use?',
      answer: 'That is the front end. Your design starts at the service it calls.',
      importance: 'irrelevant',
      why: 'Presentation changes nothing in the classes you design.',
    },
    {
      q: 'What font should the receipt email use?',
      answer: 'Any font you like.',
      importance: 'irrelevant',
      why: 'Emails are another system\'s job, and nothing in the payment model depends on them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        "Authorize a payment on a card, recording it as AUTHORIZED with a hold, or DECLINED with the provider's reason.",
        'Capture up to the authorized amount once, and refund up to what was captured, in parts.',
        'Send each new payment to the provider a routing rule picks, and every later call to that same provider.',
        'Make authorizing safe to retry: the same idempotency key returns the payment its first call made.',
        'Retry a provider that times out without ever holding or moving money twice.',
      ],
      nonFunctional: [
        'Extensible: a new provider is a new adapter, and a new routing rule a new router, with no edit to `PaymentService`.',
        "Correct money: amounts in `long` cents, converted only at each provider's boundary.",
        'In memory and on one thread in the parts; the concurrency section explains what retries at the same moment would need.',
      ],
      outOfScope: [
        'Real provider services, card storage and payment security rules: the providers here are in-process fakes.',
        'Webhooks, settlement reports and settling stuck PENDING payments in the background.',
        'Currency conversion, provider fees, and releasing a hold without capturing it.',
      ],
    },
    useCases: [
      'A checkout asks to hold the money for an order, and the payment is AUTHORIZED or DECLINED.',
      'The warehouse ships the order, and the shop captures what it shipped.',
      'A customer returns an item, and the shop refunds part of the payment.',
      'A payment in euros goes to Example Bank, and one in dollars to AcmePay.',
      'A checkout loses a response, retries with the same key, and the card is held once.',
    ],
    api: [
      {
        signature: 'PaymentService(Map<String, PaymentGateway> gateways, PaymentRouter router)',
        description: 'Builds the service from its gateways, keyed by provider name, and a router. Throws IllegalArgumentException when there are no gateways.',
      },
      {
        signature: 'Payment authorize(String idempotencyKey, PaymentRequest request)',
        description: 'Records the payment as PENDING under the key, asks the routed provider and returns it AUTHORIZED or DECLINED. A repeat returns the same payment, a key reused for another request throws IdempotencyKeyReusedException, and GatewayTimeoutException leaves the payment PENDING.',
      },
      {
        signature: 'Payment authorize(PaymentRequest request)',
        description: 'The same without a key: every call is a new payment.',
      },
      {
        signature: 'Payment capture(String paymentId, long amountCents)',
        description: 'Collects up to the authorized amount, once, at the payment\'s provider. Throws InvalidPaymentStateException or IllegalArgumentException.',
      },
      {
        signature: 'Payment refund(String paymentId, long amountCents)',
        description: 'Gives back up to what is left of the capture; the last refund makes the payment REFUNDED.',
      },
      {
        signature: 'GatewayResult authorize(String reference, PaymentRequest request)',
        description: "PaymentGateway's main method: asks one provider to hold the money under our payment id.",
      },
      {
        signature: 'String providerFor(PaymentRequest request)',
        description: "PaymentRouter's one method: names the provider for a new payment.",
      },
    ],
    entities: [
      { name: 'PaymentService', why: 'Runs each call: routes, records PENDING first, asks the gateway and stores the next version of the payment.' },
      { name: 'Payment', why: 'One payment: the request, its provider and its current state, replaced on every move.' },
      { name: 'PaymentRequest', why: 'What the shop asks for: the order, the amount in cents, the currency and the card.' },
      { name: 'PaymentState', why: 'The State pattern\'s interface: each move returns the next state or is refused.' },
      { name: 'AuthorizedState', why: 'Money is held. It knows the hold reference and how much may be captured.' },
      { name: 'CapturedState', why: 'Money is collected. It knows how much has been refunded, and gives way to REFUNDED when nothing is left.' },
      { name: 'PendingState', why: 'Recorded before the provider answers; only an answer can move it on.' },
      { name: 'PaymentGateway', why: 'The one interface every provider is adapted to.' },
      { name: 'AcmePayGateway', why: "Adapts AcmePay's library; ExampleBankGateway does the same for the bank." },
      { name: 'AcmePayApi', why: 'The fake third-party library being adapted: cents, response codes and its own timeout exception.' },
      { name: 'RetryingGateway', why: 'A decorator that asks again after a timeout, with the same reference.' },
      { name: 'PaymentRouter', why: "The variation point for choosing a provider; CurrencyRouter is today's rule." },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'State',
        why: 'A payment\'s state decides which moves it allows, and each state carries its own data: `AuthorizedState` knows how much is held, `CapturedState` how much is captured and refunded, `DeclinedState` why. Each move returns the next state, so the rules live in the states and `PaymentService` has no switch on the status.',
      },
      {
        pattern: 'Adapter',
        why: 'AcmePay and Example Bank have different libraries: cents and response codes in one, decimal strings and a checked exception in the other. `AcmePayGateway` and `ExampleBankGateway` adapt each [[adaptee]] to the one `PaymentGateway` interface the service knows, and turn each library\'s errors and timeouts into the service\'s own.',
      },
      {
        pattern: 'Strategy',
        why: '`PaymentRouter` is a one-method interface for the routing rule, and `CurrencyRouter` is today\'s rule. The gateways themselves are interchangeable ways to move money, picked per payment.',
      },
      {
        pattern: 'Decorator',
        why: '`RetryingGateway` implements `PaymentGateway` and wraps one, adding retries without touching any adapter. `Main` wraps each provider, and the tests use the adapters bare or wrapped.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The gateways and the router arrive through the constructor, and `Main` is the [[composition-root|composition root]], the only class that names the providers\' libraries.',
      },
      {
        pattern: 'Value Object',
        why: '`PaymentRequest`, `Payment`, `GatewayResult` and every state are immutable [[record|records]], so a payment handed back to the shop never changes under it.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Abstract Factory',
        why: 'An abstract factory builds a matching family of parts per provider, such as a gateway, a webhook parser and a refund validator that must agree. Here each provider needs one object, its adapter, so a factory per provider would only add a layer. It earns its place once providers come with several parts that must match.',
      },
      {
        pattern: 'Factory Method',
        why: 'No subclass decides what to create: `Main` builds each adapter once with `new` and hands them over in a map. A factory method would fit if a base gateway class needed each subclass to supply its own client object.',
      },
      {
        pattern: 'Singleton',
        why: 'There is one service in production, but each test needs a fresh one with its own fake providers, and the fakes keep state. Create the service in `Main` and inject it.',
      },
      {
        pattern: 'Chain of Responsibility',
        why: 'Trying one provider after another looks like a chain, but a payment must stay with the provider that holds its money, and a timed-out hold must never be tried elsewhere. Routing picks one provider up front instead.',
      },
    ],
    sequence: retrySequence,
    states: paymentStates,
    solution,
    solutionNotes: {
      'paymentflow/service/PaymentService.java:48': 'Keys map to payment ids, not to finished results, so a key whose first call timed out still points at its PENDING payment.',
      'paymentflow/service/PaymentService.java:51': 'The key is written down with the payment id before the provider is called. From here on, every retry uses this same id.',
      'paymentflow/service/PaymentService.java:55': 'A key comes back with a different request: that is a bug in the client, so it is refused instead of guessed at.',
      'paymentflow/service/PaymentService.java:58': 'Only a PENDING payment goes back to the provider. Anything else is answered from the record, so the card is never asked twice.',
      'paymentflow/service/PaymentService.java:64': 'The state decides first. A refused capture throws here, before the provider hears of it.',
      'paymentflow/service/PaymentService.java:92': 'An unknown provider fails here, before a payment id is used up.',
      'paymentflow/service/PaymentService.java:93': 'Every payment starts PENDING, recorded before any provider call, so a timeout always leaves a record to retry from.',
      'paymentflow/service/PaymentService.java:98': 'Every attempt carries the payment id as the reference, which is what lets a provider recognize a retry.',
      'paymentflow/service/PaymentService.java:99': 'PendingState turns the answer into AUTHORIZED or DECLINED. Any other state would refuse it.',
      'paymentflow/gateway/RetryingGateway.java:52': 'Only timeouts are retried. A decline is an answer, so it returns at once.',
      'paymentflow/gateway/RetryingGateway.java:56': 'After the last attempt the timeout goes up to the service, which leaves the payment PENDING.',
      'paymentflow/gateway/AcmePayGateway.java:27': "AcmePay's status strings become the service's own result, so no other class ever reads an AcmeResponse.",
      'paymentflow/gateway/AcmePayGateway.java:47': '[[exception-translation|Exception translation]]: the library\'s timeout becomes GatewayTimeoutException, with the original kept as its cause.',
      'paymentflow/gateway/ExampleBankGateway.java:29': 'The bank refuses a card with a checked exception; the adapter turns it into a decline, which is an answer and not an error.',
      'paymentflow/gateway/ExampleBankGateway.java:56': 'BigDecimal with a scale of 2 turns 5 cents into "0.05" exactly. Never build money from doubles.',
      'paymentflow/state/PaymentState.java:16': 'Every move refuses by default, so a state allows only what it overrides.',
      'paymentflow/state/CapturedState.java:25': 'When the last cent is refunded, the next state is REFUNDED, which allows nothing.',
      'paymentflow/state/PendingState.java:14': 'The only way out of PENDING is the provider\'s answer.',
      'paymentflow/gateway/CurrencyRouter.java:14': 'The router copies its rules, so a caller who changes their map later cannot reroute payments.',
      'paymentflow/Main.java:30': 'Main is the composition root: it wraps each adapter in a RetryingGateway, and the service never knows.',
    },
    demoOutput: demoOutput('payment-flow-p3'),
    concurrency: `**What would be shared.** The parts run on one thread, but a real checkout retries on its own schedule, so the same key can arrive twice at once: the first call is still waiting on AcmePay when the retry comes in. Both calls would see the key missing, both would open a payment, and the card would be held twice under two payment ids. The payments, the keys and each payment's state would be [[shared-mutable-state|shared mutable state]].

**What would guard it.** Claim the key atomically, with one lock or \`ConcurrentHashMap.putIfAbsent\`, so exactly one call records the PENDING payment and its id under the key. The second call then finds the PENDING payment and either waits for it or answers "still in progress", and it never opens a payment of its own. Captures and refunds of one payment need the same care: a lock per payment id makes "check the state, then move it" a single step, the [[check-then-act]] every part already avoids on one thread.

**What must not be locked.** Never hold a lock while a provider answers: a provider call takes hundreds of milliseconds, or seconds when it times out, and every other payment would wait behind it. Record PENDING under the lock, release it, call the provider, then take the lock again to store the answer. If two retries still reach a provider together, its reference check is the second safety net, which is why every call carries the payment id.`,
    edgeCases: [
      'A capture larger than the hold, or a refund larger than what is left: IllegalArgumentException, and the provider never hears of it.',
      'A second capture, a refund before capture, or any move on a DECLINED or REFUNDED payment: InvalidPaymentStateException.',
      'A provider that times out after doing the work: the retry carries the same reference, and the provider answers with its first result.',
      'Every attempt times out: the payment stays PENDING, and the same key finishes it later under the same id.',
      'The same key with a different amount or card: IdempotencyKeyReusedException, and nothing changes.',
      'A key that brought a decline brings back the same decline, without asking the provider again.',
      'Five cents goes to Example Bank as "0.05", never as ".05" or "0.5".',
      'A router that names a provider with no gateway: IllegalStateException, before a payment id is used up.',
    ],
    testsExplained: [
      {
        test: 'a provider that times out after holding the money is asked again, and the money is held once',
        proves: 'A retry is safe because it carries the same payment id. AcmePay already held the money, recognizes the reference and answers with its first result.',
      },
      {
        test: 'when every attempt times out, the payment stays PENDING, and the same key finishes it later',
        proves: 'The payment is recorded before the provider is asked, so a timeout leaves a record, and the key finishes it under the same id.',
      },
      {
        test: 'a retried authorization with the same key returns the same payment and holds the money once',
        proves: 'An idempotency key returns the first result without calling the provider again.',
      },
      {
        test: 'a key used again for a different payment is refused, and nothing changes',
        proves: 'A key belongs to one request, so a client bug cannot quietly turn into a second charge.',
      },
      {
        test: 'a decline comes back at once and is never retried',
        proves: 'RetryingGateway retries only timeouts. A decline is an answer.',
      },
      {
        test: 'capture and refund go to the provider that authorized the payment',
        proves: 'The payment remembers its provider, so the router is asked once and the money is collected where it is held.',
      },
      {
        test: "a refusal from Example Bank becomes a DECLINED payment with the bank's reason",
        proves: "The adapter turns the bank's checked exception into a decline, so the service sees one kind of answer from every provider.",
      },
      {
        test: 'capturing more than was authorized is refused, and the gateway never hears of it',
        proves: 'The state checks the move before the provider is called, so a refused call moves no money.',
      },
      {
        test: "PaymentService depends only on the gateway and router interfaces, never on an adapter or a provider's library",
        proves: 'An ArchUnit rule keeps every provider library out of the service, so a new provider never edits it.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a third provider arrives, with a library unlike the other two?',
        change:
          'Write one more adapter. `DemoWalletGateway` implements `PaymentGateway`, turns cents into Demo Wallet\'s "GBP 12.50" strings and its receipts into results, and `Main` registers it and routes pounds to it. `PaymentService`, the states and the other adapters do not change, which is the [[open-closed-principle|Open/Closed Principle]] that the Adapter pattern buys. The wallet remembers each token, so `RetryingGateway` wraps it like the others.',
        before: pickFiles(solution, ['paymentflow/Main.java']),
        after: unitFiles(`${EXT}/ext-third-provider`, { only: ['DemoWalletGateway.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if checkouts retry refunds too, after a lost response?',
        change:
          'Give refunds the same treatment as authorizations. The keyed `refund` writes down the key, the payment, the amount and a refund reference before asking the provider, and a repeat returns the payment as that refund left it. A refund that timed out is finished by its key under the same reference, so the provider gives the money back once, and a key reused for another amount is refused.',
        before: pickFiles(solution, ['paymentflow/service/PaymentService.java']),
        after: unitFiles(`${EXT}/ext-keyed-refunds`, { only: ['PaymentService.java', 'KeyedRefundTest.java'] }),
      },
    ],
    complexity: [
      { operation: 'authorize, with or without a key', time: 'O(1) on average: hash map lookups, plus one provider call per attempt', space: 'O(1) for each payment and key' },
      { operation: 'capture and refund', time: 'O(1) on average, plus one provider call per attempt', space: 'O(1)' },
      { operation: 'payment lookup', time: 'O(1) on average', space: 'O(1)' },
    ],
    mistakes: [
      'Treating a timeout as a failure and opening a new payment on retry. The first hold may have gone through, so the card ends up held twice under two references.',
      'Creating the payment id only after the provider answers. A timeout then leaves no record and no id, and the retry cannot reuse the reference the provider remembers.',
      'Retrying declines. A declined card stays declined, and hammering it looks like card testing to the provider.',
      'Letting the service import the providers\' libraries, or switching on the provider name inside it. Each new provider then edits the service instead of adding one adapter.',
      'A status enum with `if` checks spread through the service. The State pattern keeps each state\'s rules and data in one place.',
      'Money as `double`, or building "12.34" by hand. Keep `long` cents and use `BigDecimal.valueOf(cents, 2)` at the boundary.',
      'Failing over a timed-out authorization to another provider. The first one may be holding the money, so only a definite refusal should send a payment elsewhere.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Authorize, capture and refund work, with clear status rules and named exceptions.',
          'Money stays in `long` cents, and refunds can never exceed what was captured.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Each provider sits behind an adapter, and the service names only `PaymentGateway` and `PaymentRouter`.',
          'Uses idempotency keys and records the payment before calling the provider.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Treats a timeout as an unknown outcome: retries with the same reference, and never fails over a timed-out hold.',
          'Explains how retries of one key at the same moment would be claimed atomically, without holding a lock across a provider call.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'The checkout times out and sends the same payment again. What happens?',
      a: 'It sends the same idempotency key, so the service finds the payment that key already opened. If that payment is AUTHORIZED or DECLINED, the service returns it without calling the provider; if it is still PENDING, the service asks again with the same payment id, and the provider answers with its first result.',
    },
    {
      q: 'How would you add a third provider?',
      a: "Write an adapter that implements `PaymentGateway` and translates the new library's amounts, answers and errors, then register it in `Main` and give the router a rule for it. The service, the states and the other adapters never change.",
    },
    {
      q: 'Two retries with the same key arrive at the same moment. What could go wrong, and how would you stop it?',
      a: 'Both could see the key missing and open two payments, holding the card twice. Claim the key atomically, with one lock or `putIfAbsent`, so only one call records the PENDING payment; the other finds it PENDING and waits or answers "in progress". The provider\'s reference check stays as a second safety net.',
    },
    {
      q: 'Why not fail over to the other provider when AcmePay times out?',
      a: 'AcmePay may already be holding the money, and moving the payment to Example Bank would hold it twice. Fail over only on a definite answer, such as a refused connection, and let a timed-out payment stay PENDING until its own provider answers.',
    },
    {
      q: "How would you handle a provider's webhook saying a PENDING payment was approved?",
      a: 'Look the payment up by the reference the provider sends back, which is our payment id, and apply the answer with `PendingState.answer`. The same state rules refuse a webhook for a payment that has already moved on, so a late or repeated webhook changes nothing.',
    },
    {
      q: 'How long should the service keep idempotency keys?',
      a: 'At least as long as any client might retry, often a day or more, and then expire them. Keep each key with the request it was used for, so a reused key with a different request is still refused.',
    },
    {
      q: 'How would you let a shop release a hold without capturing it?',
      a: 'With the State pattern it is one new state and one override: `VoidedState`, and a `voidHold` move in `AuthorizedState` that returns it. Each gateway also needs a release call, which each adapter maps to its library.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Authorize, capture and refund follow the lifecycle, with partial captures and refunds, and a refused move changes nothing and never reaches a provider.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'State for the payment\'s moves, Adapter for each provider\'s library and Decorator for retries, each solving a problem the parts create.', weight: 15, lessonId: 'choosing-patterns' },
    { area: 'extensibility', item: 'A new provider is one adapter and one line in `Main`; the service names only `PaymentGateway` and `PaymentRouter`.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'validation', item: 'Bad amounts and forbidden moves fail fast with named exceptions, a reused key is refused, and a timeout is reported, never hidden.', weight: 15, lessonId: 'error-handling' },
    { area: 'responsibilities', item: 'The service runs each call, the states own the lifecycle rules, the adapters own each provider\'s quirks and RetryingGateway owns retries.', weight: 10, lessonId: 'responsibilities' },
    { area: 'tests', item: 'Fake providers that time out before and after the work prove that a retry never moves money twice.', weight: 10, lessonId: 'testing-design' },
    { area: 'encapsulation', item: "Payments and states are immutable records, and the service's maps are private.", weight: 5, lessonId: 'immutability-records' },
    { area: 'threadSafety', item: 'Explains how a retry of the same key at the same moment would be claimed atomically, without holding a lock across a provider call.', weight: 10, lessonId: 'thread-safe-classes' },
  ],
};

export default problem;
