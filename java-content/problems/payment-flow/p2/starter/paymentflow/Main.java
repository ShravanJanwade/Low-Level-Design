package paymentflow;

import java.util.Currency;
import java.util.Map;
import paymentflow.gateway.AcmePayGateway;
import paymentflow.gateway.CurrencyRouter;
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.gateway.PaymentGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.service.PaymentService;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.ExampleBankApi;

/** Runs part 2: euros go to Example Bank and everything else to AcmePay, each through its adapter. */
public final class Main {
    private static final Currency USD = Currency.getInstance("USD");
    private static final Currency EUR = Currency.getInstance("EUR");
    private static final String ACME = "acmepay";
    private static final String BANK = "examplebank";

    public static void main(String[] args) {
        AcmePayApi acme = new AcmePayApi();
        ExampleBankApi bank = new ExampleBankApi();
        Map<String, PaymentGateway> gateways =
                Map.of(ACME, new AcmePayGateway(acme), BANK, new ExampleBankGateway(bank));
        PaymentService payments = new PaymentService(gateways, new CurrencyRouter(Map.of(EUR, BANK), ACME));
        System.out.println("Payments in EUR go to " + BANK + "; every other currency goes to " + ACME);

        Payment dollars = payments.authorize(new PaymentRequest("A-100", 2000, USD, "card-ok"));
        show("Authorize order A-100", dollars);
        Payment euros = payments.authorize(new PaymentRequest("B-200", 3500, EUR, "card-ok"));
        show("Authorize order B-200", euros);
        show("Authorize order B-201", payments.authorize(new PaymentRequest("B-201", 999, EUR, ExampleBankApi.REFUSED_CARD)));
        payments.capture(euros.id(), 3500);
        show("Capture " + euros.id() + " and refund " + amount(1000, EUR), payments.refund(euros.id(), 1000));
        show("Capture " + dollars.id(), payments.capture(dollars.id(), 2000));
        System.out.println("AcmePay moved: " + String.join(", ", acme.moves()));
        System.out.println("Example Bank moved: " + String.join(", ", bank.moves()));
    }

    private static void show(String action, Payment payment) {
        Currency currency = payment.request().currency();
        String detail = payment.declineReason()
                .map(reason -> " (" + reason + ")")
                .orElse(", captured " + amount(payment.capturedCents(), currency) + ", refunded "
                        + amount(payment.refundedCents(), currency));
        System.out.println(action + ": " + payment.id() + " for " + amount(payment.request().amountCents(), currency)
                + " via " + payment.provider() + " is " + payment.status() + detail);
    }

    private static String amount(long cents, Currency currency) {
        return String.format("%d.%02d %s", cents / 100, cents % 100, currency.getCurrencyCode());
    }
}
