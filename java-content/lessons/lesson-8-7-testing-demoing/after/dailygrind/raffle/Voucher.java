package dailygrind.raffle;

import java.time.LocalDate;
import java.util.Objects;

/** A prize voucher: its code, who won it, and the last day it can be used. */
public record Voucher(String code, String winner, LocalDate lastDay) {
    public Voucher {
        Objects.requireNonNull(code, "code");
        Objects.requireNonNull(winner, "winner");
        Objects.requireNonNull(lastDay, "lastDay");
    }
}
