package paymentflow.thirdparty;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * A stand-in for Demo Wallet's client library: money is one string such as "GBP 12.34", and every answer
 * is a WalletReceipt. The wallet remembers each token, so a repeated call moves no money twice.
 */
public final class DemoWalletApi {
    public static final String DECLINED_CARD = "card-declined";

    private final Map<String, WalletReceipt> authorizationByToken = new HashMap<>();
    private final Set<String> captured = new HashSet<>();
    private final Set<String> refundTokens = new HashSet<>();
    private final List<String> moves = new ArrayList<>();
    private int nextAuthorization = 1;

    /** Authorizes money such as "GBP 12.34" on a card; a repeated token gets the first receipt back. */
    public WalletReceipt authorize(String token, String card, String money) {
        return authorizationByToken.computeIfAbsent(token, t -> newAuthorization(t, card, money));
    }

    /** Captures authorized money; capturing the same authorization again moves nothing. */
    public WalletReceipt capture(String authorizationId, String money) {
        if (captured.add(authorizationId)) {
            moves.add("capture " + money + " on " + authorizationId);
        }
        return new WalletReceipt(true, authorizationId, null);
    }

    /** Refunds captured money; a repeated refund token moves nothing. */
    public WalletReceipt refund(String authorizationId, String refundToken, String money) {
        if (refundTokens.add(refundToken)) {
            moves.add("refund " + money + " on " + authorizationId + " as " + refundToken);
        }
        return new WalletReceipt(true, authorizationId, null);
    }

    /** Every time the wallet really authorized or moved money, oldest first. */
    public List<String> moves() {
        return List.copyOf(moves);
    }

    private WalletReceipt newAuthorization(String token, String card, String money) {
        if (card.equals(DECLINED_CARD)) {
            return new WalletReceipt(false, null, "CARD_BLOCKED");
        }
        String authorizationId = "DW-" + nextAuthorization++;
        moves.add("authorize " + money + " for " + token + " as " + authorizationId);
        return new WalletReceipt(true, authorizationId, null);
    }
}
