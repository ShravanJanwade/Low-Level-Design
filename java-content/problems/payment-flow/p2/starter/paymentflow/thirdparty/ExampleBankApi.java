package paymentflow.thirdparty;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * A stand-in for Example Bank's client library: amounts are decimal strings such as "12.34", and a refused
 * card is a checked CardRefusedException. The bank remembers each reference, reservation and return, so a
 * repeated call moves no money twice. Leave this file as it is.
 */
public final class ExampleBankApi {
    public static final String REFUSED_CARD = "card-declined";

    private final Map<String, String> reservationByReference = new HashMap<>();
    private final Set<String> collected = new HashSet<>();
    private final Set<String> returnRefs = new HashSet<>();
    private final List<String> moves = new ArrayList<>();
    private int nextReservation = 1;
    private int timeoutsLeft;
    private boolean timeOutAfterWork;

    /** Reserves an amount on a card and returns the reservation id; a repeated reference gets the same id. */
    public String reserve(String reference, String card, String amount, String currencyCode)
            throws CardRefusedException {
        timeOutBeforeWork();
        if (card.equals(REFUSED_CARD)) {
            throw new CardRefusedException("do not honor");
        }
        String reservationId = reservationByReference.computeIfAbsent(
                reference, ref -> newReservation(ref, amount, currencyCode));
        timeOutAfterWork();
        return reservationId;
    }

    /** Collects a reserved amount; collecting the same reservation again moves nothing. */
    public void collect(String reservationId, String amount) {
        timeOutBeforeWork();
        if (collected.add(reservationId)) {
            moves.add("collect " + amount + " from " + reservationId);
        }
        timeOutAfterWork();
    }

    /** Returns collected money; a repeated reference moves nothing. */
    public void returnFunds(String reservationId, String reference, String amount) {
        timeOutBeforeWork();
        if (returnRefs.add(reference)) {
            moves.add("return " + amount + " from " + reservationId + " as " + reference);
        }
        timeOutAfterWork();
    }

    /** Makes the next calls time out, either before the bank does the work or after. For tests and demos. */
    public void timeOutNext(int calls, boolean afterTheWork) {
        timeoutsLeft = calls;
        timeOutAfterWork = afterTheWork;
    }

    /** Every time the bank really reserved or moved money, oldest first. */
    public List<String> moves() {
        return List.copyOf(moves);
    }

    private String newReservation(String reference, String amount, String currencyCode) {
        String reservationId = "EB-" + nextReservation++;
        moves.add("reserve " + amount + " " + currencyCode + " for " + reference + " as " + reservationId);
        return reservationId;
    }

    private void timeOutBeforeWork() {
        if (timeoutsLeft > 0 && !timeOutAfterWork) {
            timeoutsLeft--;
            throw new BankTimeoutException();
        }
    }

    private void timeOutAfterWork() {
        if (timeoutsLeft > 0 && timeOutAfterWork) {
            timeoutsLeft--;
            throw new BankTimeoutException();
        }
    }
}
