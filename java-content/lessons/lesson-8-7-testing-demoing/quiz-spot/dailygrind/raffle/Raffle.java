package dailygrind.raffle;

import java.time.Clock;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Random;
import java.util.Set;

/** Draws a weekly winner among the members and checks the prize voucher when it is used. */
public final class Raffle {
    private static final int VALID_DAYS = 7;

    private final Clock clock;
    private final Random random;
    private final Map<String, Voucher> vouchers = new HashMap<>();
    private final Set<String> used = new HashSet<>();

    public Raffle(Clock clock, Random random) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.random = Objects.requireNonNull(random, "random");
    }

    /** Picks one member at random and issues a voucher that lasts a week from today. */
    public Voucher draw(List<String> members) {
        if (members.isEmpty()) {
            throw new IllegalArgumentException("A draw needs at least one member");
        }
        String winner = members.get(random.nextInt(members.size()));
        String code = "V" + (vouchers.size() + 1);
        Voucher voucher = new Voucher(code, winner, today().plusDays(VALID_DAYS));
        vouchers.put(code, voucher);
        return voucher;
    }

    /** Uses a voucher today: accepted once, up to and including its last day. */
    public Redemption redeem(String code) {
        Voucher voucher = vouchers.get(code);
        if (voucher == null) {
            throw new IllegalArgumentException("No voucher called " + code);
        }
        if (used.contains(code)) {
            return Redemption.ALREADY_USED;
        }
        if (today().isAfter(voucher.lastDay())) {
            return Redemption.EXPIRED;
        }
        used.add(code);
        return Redemption.ACCEPTED;
    }

    private LocalDate today() {
        return LocalDate.now(clock);
    }
}
