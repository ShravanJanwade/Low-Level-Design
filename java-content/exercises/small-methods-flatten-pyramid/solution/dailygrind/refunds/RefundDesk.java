package dailygrind.refunds;

import java.time.Clock;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Decides refunds at the counter: guard clauses first, then the refund itself. */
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
        Sale sale = sales.get(request.receipt());
        if (sale == null) {
            return "Refused: no sale with receipt " + request.receipt();
        }
        Optional<String> problem = problemWith(sale, request);
        if (problem.isPresent()) {
            return "Refused: " + problem.get();
        }
        sale.markRefunded();
        return "Refunded " + request.amountCents() + " cents on receipt " + sale.receipt();
    }

    private Optional<String> problemWith(Sale sale, RefundRequest request) {
        if (sale.isRefunded()) {
            return Optional.of("receipt " + sale.receipt() + " was already refunded");
        }
        if (isTooOld(sale)) {
            return Optional.of("the 24-hour refund window has passed");
        }
        if (!isWithinTotal(request.amountCents(), sale)) {
            return Optional.of("the amount must be 1 to " + sale.totalCents() + " cents");
        }
        if (needsManager(request)) {
            return Optional.of("refunds over " + MANAGER_LIMIT_CENTS + " cents need a manager");
        }
        return Optional.empty();
    }

    private boolean isTooOld(Sale sale) {
        Duration age = Duration.between(sale.soldAt(), clock.instant());
        return age.compareTo(REFUND_WINDOW) > 0;
    }

    private static boolean isWithinTotal(long amountCents, Sale sale) {
        return amountCents > 0 && amountCents <= sale.totalCents();
    }

    private static boolean needsManager(RefundRequest request) {
        return request.amountCents() > MANAGER_LIMIT_CENTS && !request.managerApproved();
    }
}
