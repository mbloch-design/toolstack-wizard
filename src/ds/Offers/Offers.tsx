import type { ComponentType, ReactNode, SVGProps } from "react";
import { Plus } from "@/lib/icons";
import styles from "./Offers.module.css";

export type OfferBenefit = {
  /** The same subject keeps the same icon from one offer to the next (delay, link, badge), so the eye compares across. */
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  text: string;
};

export type OfferPlan = {
  /** The offer's name, its card's heading. */
  name: string;
  /** Before the price (« À partir de »). */
  from?: string;
  price: string;
  /** One small label beside the price (« Recommandée »); one offer only. */
  recommended?: string;
  /** What the vendor gets, in one sentence. */
  result: string;
  action: ReactNode;
  /** The offer this one builds on (« Tout ce qu’inclut la publication prioritaire »), above its own benefits. */
  includes?: string;
  /** Three or four at most: a card is read in five seconds. */
  benefits: OfferBenefit[];
};

/**
 * Three separate boxes, without pictures: the decision on top (name, price, result, action), what comes with it below.
 * The rows are shared, so prices, results, actions and lists line up whatever their text.
 */
export function Offers({ label, plans, children }: { label: string; plans: OfferPlan[]; children?: ReactNode }) {
  return (
    <div className={styles.offers} data-offers="">
      <ul className={styles.grid} aria-label={label}>
        {plans.map((plan) => (
          <li key={plan.name} className={styles.card} data-lead={plan.recommended ? "" : undefined}>
            <div className={styles.top}>
              <h3 className={styles.name}>{plan.name}</h3>
              <div className={styles.head}>
                <p className={styles.price}>{plan.from && <span className={styles.from}>{plan.from} </span>}{plan.price}</p>
                {plan.recommended && <span className={styles.recommended}>{plan.recommended}</span>}
              </div>
              <p className={styles.result}>{plan.result}</p>
              <div className={styles.action}>{plan.action}</div>
            </div>
            <div className={styles.bottom}>
              {plan.includes && <p className={styles.includes}>{plan.includes}<Plus aria-hidden /></p>}
              <ul className={styles.benefits}>
                {plan.benefits.map(({ icon: Icon, text }) => <li key={text}><Icon aria-hidden /><span>{text}</span></li>)}
              </ul>
            </div>
          </li>
        ))}
      </ul>
      {children && <div className={styles.common}>{children}</div>}
    </div>
  );
}
