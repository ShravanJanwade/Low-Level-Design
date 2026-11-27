package paymentflow.gateway;

import java.math.BigDecimal;
import java.util.Objects;
import paymentflow.exception.GatewayTimeoutException;
import paymentflow.model.GatewayResult;
import paymentflow.model.PaymentRequest;
import paymentflow.thirdparty.BankTimeoutException;
import paymentflow.thirdparty.CardRefusedException;
import paymentflow.thirdparty.ExampleBankApi;

/** Adapts Example Bank's library to PaymentGateway: cents become decimal strings, a refusal a decline, a timeout ours. */
public final class ExampleBankGateway implements PaymentGateway {
    private static final String PROVIDER = "Example Bank";
    private static final int CENT_DIGITS = 2;

    private final ExampleBankApi bank;

    public ExampleBankGateway(ExampleBankApi bank) {
        this.bank = Objects.requireNonNull(bank, "bank");
    }

    @Override
    public GatewayResult authorize(String reference, PaymentRequest request) {
        try {
            String reservationId = bank.reserve(reference, request.card(), decimal(request.amountCents()),
                    request.currency().getCurrencyCode());
            return GatewayResult.approved(reservationId);
        } catch (CardRefusedException refused) {
            return GatewayResult.declined(refused.reason());
        } catch (BankTimeoutException timeout) {
            throw new GatewayTimeoutException(PROVIDER, timeout);
        }
    }

    @Override
    public void capture(String holdReference, long amountCents) {
        try {
            bank.collect(holdReference, decimal(amountCents));
        } catch (BankTimeoutException timeout) {
            throw new GatewayTimeoutException(PROVIDER, timeout);
        }
    }

    @Override
    public void refund(String holdReference, String refundReference, long amountCents) {
        try {
            bank.returnFunds(holdReference, refundReference, decimal(amountCents));
        } catch (BankTimeoutException timeout) {
            throw new GatewayTimeoutException(PROVIDER, timeout);
        }
    }

    /** 1234 cents become "12.34", and 5 cents become "0.05". */
    private static String decimal(long cents) {
        return BigDecimal.valueOf(cents, CENT_DIGITS).toPlainString();
    }
}
