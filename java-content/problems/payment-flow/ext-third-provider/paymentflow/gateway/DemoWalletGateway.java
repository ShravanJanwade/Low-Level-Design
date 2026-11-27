package paymentflow.gateway;

import java.math.BigDecimal;
import java.util.Currency;
import java.util.Objects;
import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.DemoWalletApi;
import paymentflow.thirdparty.WalletReceipt;

/** Adapts Demo Wallet's library to PaymentGateway: cents become "GBP 12.34", and receipts become results. */
public final class DemoWalletGateway implements PaymentGateway {
    private static final int CENT_DIGITS = 2;

    private final DemoWalletApi wallet;
    private final Currency currency;

    public DemoWalletGateway(DemoWalletApi wallet, Currency currency) {
        this.wallet = Objects.requireNonNull(wallet, "wallet");
        this.currency = Objects.requireNonNull(currency, "currency");
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        if (!request.currency().equals(currency)) {
            throw new IllegalArgumentException("This wallet account takes only " + currency);
        }
        WalletReceipt receipt = wallet.authorize(reference, request.card(), money(request.amountCents()));
        return receipt.ok()
                ? GatewayResult.approved(receipt.authorizationId())
                : GatewayResult.declined(receipt.errorCode());
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        requireOk(wallet.capture(holdReference, money(amountCents)));
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        requireOk(wallet.refund(holdReference, refundReference, money(amountCents)));
    }

    /** 1234 cents become "GBP 12.34". */
    private String money(long cents) {
        return currency.getCurrencyCode() + " " + BigDecimal.valueOf(cents, CENT_DIGITS).toPlainString();
    }

    private static void requireOk(WalletReceipt receipt) {
        if (!receipt.ok()) {
            throw new IllegalStateException("Demo Wallet refused the call: " + receipt.errorCode());
        }
    }
}
