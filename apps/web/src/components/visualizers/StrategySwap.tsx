import { motion } from 'motion/react';
import { BlueprintPanel, LINE, PANEL, SIGNAL } from '@/components/diagram/BlueprintPanel';
import { SignalDot } from '@/components/diagram/SignalDot';
import { StepFrame, useStepper } from '@/components/diagram/StepPlayer';
import { EdgeLabelView } from '@/components/diagram/UmlDiagram';
import { useReducedMotion } from '@/lib/hooks';
import type { Pt } from '@/components/diagram/geometry';

type StrategyCard = { id: string; label: string; rule: string; result: number };

const STRATEGIES: StrategyCard[] = [
  { id: 'happy', label: 'HappyHourPricing', rule: 'subtotal * 80 / 100', result: 400 },
  { id: 'student', label: 'StudentPricing', rule: 'max(subtotal - 100, 0)', result: 400 },
  { id: 'lambda', label: 'subtotal -> subtotal', rule: 'a lambda', result: 500 },
];

type SceneStep = { holds: string; call: boolean; code: string; caption: string };

const STEPS: SceneStep[] = [
  { holds: 'happy', call: false, code: 'new Checkout(new HappyHourPricing())', caption: 'Main builds a Checkout and hands it a HappyHourPricing. Checkout stores it in a field typed as PricingStrategy.' },
  { holds: 'happy', call: true, code: 'checkout.totalCents(500)', caption: 'totalCents(500) checks the subtotal, then calls pricing.apply(500). The strategy answers 400, and Checkout returns it.' },
  { holds: 'student', call: false, code: 'new Checkout(new StudentPricing())', caption: 'A different Checkout gets a StudentPricing. Checkout.java did not change; only the object plugged into it did.' },
  { holds: 'student', call: true, code: 'checkout.totalCents(500)', caption: 'The same call now reaches StudentPricing, which takes one dollar off: 400.' },
  { holds: 'lambda', call: false, code: 'new Checkout(subtotal -> subtotal)', caption: 'PricingStrategy has one method, so a lambda can be a strategy too. This one charges the regular price.' },
  { holds: 'lambda', call: true, code: 'checkout.totalCents(500)', caption: 'Checkout calls apply(500) exactly as before and gets 500. Three rules, zero edits to Checkout.' },
];

const MAIN = { x: 24, y: 40, w: 128, h: 52 };
const CHECKOUT = { x: 248, y: 40, w: 200, h: 52 };
const SLOT = { x: 248, y: 148, w: 200, h: 60 };
const SHELF_Y = 268;
const CARD_W = 184;
const CARD_H = 60;

function shelfX(index: number): number {
  return 24 + index * (CARD_W + 24);
}

/** The Strategy pattern at runtime: one Checkout, three swappable pricing rules. */
export function StrategySwap() {
  const stepper = useStepper(STEPS.length);
  const reduced = useReducedMotion();
  const step = STEPS[stepper.index] as SceneStep;
  const holding = STRATEGIES.find((s) => s.id === step.holds) as StrategyCard;
  const width = shelfX(STRATEGIES.length) + 8;
  const height = SHELF_Y + CARD_H + 32;

  const callPath: Pt[] = [
    { x: MAIN.x + MAIN.w, y: MAIN.y + 26 },
    { x: CHECKOUT.x, y: CHECKOUT.y + 26 },
    { x: CHECKOUT.x + 100, y: CHECKOUT.y + 26 },
    { x: CHECKOUT.x + 100, y: SLOT.y + 30 },
  ];

  return (
    <StepFrame stepper={stepper} label="Strategy swapping animation" caption={step.caption}>
      <BlueprintPanel
        viewBox={{ x: 0, y: 0, w: width, h: height }}
        label="Checkout calling whichever PricingStrategy it holds"
        description={`Strategy animation. Step ${stepper.index + 1}: ${step.code}. Checkout holds ${holding.label}. ${step.caption}`}
        caption="Checkout.java stays the same through every step."
      >
        <rect x={MAIN.x} y={MAIN.y} width={MAIN.w} height={MAIN.h} rx={8} fill="#FFFFFF" />
        <text x={MAIN.x + MAIN.w / 2} y={MAIN.y + 31} textAnchor="middle" fill="#13233A" style={{ font: '600 17px "Barlow Semi Condensed"' }}>
          Main
        </text>
        <rect x={CHECKOUT.x} y={CHECKOUT.y} width={CHECKOUT.w} height={CHECKOUT.h} rx={8} fill="#FFFFFF" />
        <text x={CHECKOUT.x + CHECKOUT.w / 2} y={CHECKOUT.y + 31} textAnchor="middle" fill="#13233A" style={{ font: '600 17px "Barlow Semi Condensed"' }}>
          Checkout
        </text>
        <line x1={MAIN.x + MAIN.w} x2={CHECKOUT.x} y1={MAIN.y + 26} y2={CHECKOUT.y + 26} stroke={LINE} strokeWidth={1.5} />
        <EdgeLabelView text={step.call ? 'totalCents(500)' : 'new Checkout(…)'} x={(MAIN.x + MAIN.w + CHECKOUT.x) / 2} y={MAIN.y + 18} />
        <line x1={CHECKOUT.x + 100} x2={CHECKOUT.x + 100} y1={CHECKOUT.y + CHECKOUT.h} y2={SLOT.y} stroke={LINE} strokeWidth={1.5} />
        <EdgeLabelView text="pricing.apply(…)" x={CHECKOUT.x + 108} y={CHECKOUT.y + CHECKOUT.h + 30} anchor="start" />
        <rect x={SLOT.x - 6} y={SLOT.y - 6} width={SLOT.w + 12} height={SLOT.h + 12} rx={10} fill="none" stroke={LINE} strokeOpacity={0.6} strokeDasharray="5 4" />
        <text x={SLOT.x + SLOT.w + 14} y={SLOT.y + 24} fill={LINE} fillOpacity={0.8} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
          field: PricingStrategy
        </text>
        <text x={SLOT.x + SLOT.w + 14} y={SLOT.y + 42} fill={LINE} fillOpacity={0.8} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
          set once, in the constructor
        </text>
        <text x={24} y={SHELF_Y - 14} fill={LINE} fillOpacity={0.7} style={{ font: '400 12px "Atkinson Hyperlegible Next"' }}>
          Available strategies
        </text>
        {STRATEGIES.map((s, i) => {
          const inSlot = s.id === step.holds;
          const target = inSlot ? { x: SLOT.x + (SLOT.w - CARD_W) / 2, y: SLOT.y } : { x: shelfX(i), y: SHELF_Y };
          return (
            <g key={s.id}>
              {inSlot && <rect x={shelfX(i)} y={SHELF_Y} width={CARD_W} height={CARD_H} rx={8} fill="none" stroke={LINE} strokeOpacity={0.35} strokeDasharray="4 4" />}
              <motion.g
                initial={false}
                animate={{ x: target.x, y: target.y }}
                transition={reduced ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <rect width={CARD_W} height={CARD_H} rx={8} fill="#FFFFFF" stroke={inSlot ? SIGNAL : 'none'} strokeWidth={2.5} />
                <rect width={CARD_W} height={3} rx={1.5} fill="#0F6E7A" />
                <text x={12} y={25} fill="#13233A" style={{ font: s.id === 'lambda' ? '400 13px "Atkinson Hyperlegible Mono"' : '600 16px "Barlow Semi Condensed"' }}>
                  {s.label}
                </text>
                <text x={12} y={46} fill="#4E5D73" style={{ font: '400 12px "Atkinson Hyperlegible Mono"' }}>
                  {s.rule}
                </text>
              </motion.g>
            </g>
          );
        })}
        {step.call && <SignalDot key={`call-${stepper.index}`} points={callPath} duration={1.1} />}
        {step.call && (
          <g>
            <rect x={MAIN.x} y={MAIN.y + MAIN.h + 12} width={MAIN.w} height={28} rx={6} fill={PANEL} stroke={SIGNAL} strokeWidth={1.5} />
            <text x={MAIN.x + MAIN.w / 2} y={MAIN.y + MAIN.h + 31} textAnchor="middle" fill={SIGNAL} style={{ font: '400 13px "Atkinson Hyperlegible Mono"' }}>
              returns {holding.result}
            </text>
          </g>
        )}
      </BlueprintPanel>
    </StepFrame>
  );
}
