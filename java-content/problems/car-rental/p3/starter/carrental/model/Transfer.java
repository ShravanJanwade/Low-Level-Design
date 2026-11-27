package carrental.model;

import java.time.LocalDate;
import java.util.Objects;

/** One car moved from one branch to another, and the day it moved. Leave this file as it is. */
public record Transfer(String plate, String fromBranch, String toBranch, LocalDate date) {
    public Transfer {
        Objects.requireNonNull(plate, "plate");
        Objects.requireNonNull(fromBranch, "fromBranch");
        Objects.requireNonNull(toBranch, "toBranch");
        Objects.requireNonNull(date, "date");
    }
}
