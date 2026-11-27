package paymentflow.thirdparty;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * A stand-in for AcmePay's client library: amounts in cents, and every answer is an AcmeResponse. AcmePay
 * remembers each merchant reference, hold and refund reference, so a repeated call gets the first answer
 * and moves no money twice. Leave this file as it is.
 */
public final class AcmePayApi {
    public static final String DECLINED_CARD = "card-declined";

    private final Map<String, AcmeResponse> holdByMerchantRef = new HashMap<>();
    private final Set<String> settledHolds = new HashSet<>();
    private final Set<String> refundRefs = new HashSet<>();
    private final List<String> moves = new ArrayList<>();
    private int nextHold = 1;
    private int timeoutsLeft;
    private boolean timeOutAfterWork;

    /** Holds money on a card; a repeated merchant reference gets the first answer back. */
    public AcmeResponse hold(String merchantRef, String card, long amountCents) {
        timeOutBeforeWork();
        AcmeResponse response = holdByMerchantRef.computeIfAbsent(merchantRef, ref -> newHold(ref, card, amountCents));
        timeOutAfterWork();
        return response;
    }

    /** Collects held money; settling the same hold again moves nothing. */
    public AcmeResponse settle(String holdId, long amountCents) {
        timeOutBeforeWork();
        if (settledHolds.add(holdId)) {
            moves.add("settle " + amountCents + " from " + holdId);
        }
        timeOutAfterWork();
        return new AcmeResponse("OK", holdId, "settled");
    }

    /** Gives settled money back; a repeated refund reference moves nothing. */
    public AcmeResponse giveBack(String holdId, String refundRef, long amountCents) {
        timeOutBeforeWork();
        if (refundRefs.add(refundRef)) {
            moves.add("give back " + amountCents + " from " + holdId + " as " + refundRef);
        }
        timeOutAfterWork();
        return new AcmeResponse("OK", holdId, "given back");
    }

    /** Makes the next calls time out, either before AcmePay does the work or after. For tests and demos. */
    public void timeOutNext(int calls, boolean afterTheWork) {
        timeoutsLeft = calls;
        timeOutAfterWork = afterTheWork;
    }

    /** Every time AcmePay really held or moved money, oldest first. */
    public List<String> moves() {
        return List.copyOf(moves);
    }

    private AcmeResponse newHold(String merchantRef, String card, long amountCents) {
        if (card.equals(DECLINED_CARD)) {
            return new AcmeResponse("DECLINED", null, "insufficient funds");
        }
        String holdId = "ACME-" + nextHold++;
        moves.add("hold " + amountCents + " for " + merchantRef + " as " + holdId);
        return new AcmeResponse("APPROVED", holdId, "approved");
    }

    private void timeOutBeforeWork() {
        if (timeoutsLeft > 0 && !timeOutAfterWork) {
            timeoutsLeft--;
            throw new AcmeTimeoutException();
        }
    }

    private void timeOutAfterWork() {
        if (timeoutsLeft > 0 && timeOutAfterWork) {
            timeoutsLeft--;
            throw new AcmeTimeoutException();
        }
    }
}
