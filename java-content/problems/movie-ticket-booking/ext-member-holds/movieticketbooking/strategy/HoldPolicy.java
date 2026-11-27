package movieticketbooking.strategy;

import java.time.Duration;

/** Decides how long a hold keeps its seats for a customer. */
public interface HoldPolicy {
    /** How long this customer's hold lasts before its seats go back on sale. */
    Duration holdTime(String customer);
}
