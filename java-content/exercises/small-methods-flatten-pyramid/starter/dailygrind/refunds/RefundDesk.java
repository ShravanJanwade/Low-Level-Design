package dailygrind.refunds;

import java.time.Clock;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Decides refunds at the counter. */
public class RefundDesk {
    private static final Duration REFUND_WINDOW = Duration.ofHours(24);
    private static final long MANAGER_LIMIT_CENTS = 2_000;

    private final Map<String, Sale> sales = new HashMap<>();
    private final Clock clock;

    public RefundDesk(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public void record(Sale sale) {
        sales.put(sale.receipt(), sale);
    }

    public String refund(RefundRequest request) {
        String answer;
        Sale sale = sales.get(request.receipt());
        if (sale != null) {
            if (!sale.isRefunded()) {
                Duration age = Duration.between(sale.soldAt(), clock.instant());
                if (age.compareTo(REFUND_WINDOW) <= 0) {
                    long amount = request.amountCents();
                    if (amount > 0 && amount <= sale.totalCents()) {
                        if (amount <= MANAGER_LIMIT_CENTS || request.managerApproved()) {
                            sale.markRefunded();
                            answer = "Refunded " + amount + " cents on receipt " + sale.receipt();
                        } else {
                            answer = "Refused: refunds over " + MANAGER_LIMIT_CENTS + " cents need a manager";
                        }
                    } else {
                        answer = "Refused: the amount must be 1 to " + sale.totalCents() + " cents";
                    }
                } else {
                    answer = "Refused: the 24-hour refund window has passed";
                }
            } else {
                answer = "Refused: receipt " + sale.receipt() + " was already refunded";
            }
        } else {
            answer = "Refused: no sale with receipt " + request.receipt();
        }
        return answer;
    }
}
