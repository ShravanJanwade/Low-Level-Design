package paymentflow;

import java.util.Currency;
import java.util.Map;
import paymentflow.exception.GatewayTimeoutException;
import paymentflow.exception.IdempotencyKeyReusedException;
import paymentflow.gateway.AcmePayGateway;
import paymentflow.gateway.CurrencyRouter;
import paymentflow.gateway.DemoWalletGateway;
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.gateway.PaymentGateway;
import paymentflow.gateway.RetryingGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.service.PaymentService;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.DemoWalletApi;
import paymentflow.thirdparty.ExampleBankApi;

/** Runs every part with a third provider: pounds now go to Demo Wallet through its own adapter. */
public final class Main {
    private static final Currency USD = Currency.getInstance("USD");
    private static final Currency EUR = Currency.getInstance("EUR");
    private static final Currency GBP = Currency.getInstance("GBP");
    private static final String ACME = "acmepay";
    private static final String BANK = "examplebank";
    private static final String WALLET = "demowallet";
    private static final int ATTEMPTS = 3;

    public static void main(String[] args) {
        AcmePayApi acme = new AcmePayApi();
        ExampleBankApi bank = new ExampleBankApi();
        DemoWalletApi wallet = new DemoWalletApi();
        Map<String, PaymentGateway> gateways = Map.of(
                ACME, new RetryingGateway(new AcmePayGateway(acme), ATTEMPTS),
                BANK, new RetryingGateway(new ExampleBankGateway(bank), ATTEMPTS),
                WALLET, new RetryingGateway(new DemoWalletGateway(wallet, GBP), ATTEMPTS));
        PaymentService payments =
                new PaymentService(gateways, new CurrencyRouter(Map.of(EUR, BANK, GBP, WALLET), ACME));
        System.out.println("EUR goes to " + BANK + ", GBP to " + WALLET + ", everything else to " + ACME);

        PaymentRequest shoes = new PaymentRequest("A-100", 2000, USD, "card-ok");
        show("Key order-A-100", payments.authorize("order-A-100", shoes));
        show("The shop retries order-A-100", payments.authorize("order-A-100", shoes));

        acme.timeOutNext(1, true);
        System.out.println("AcmePay will time out once, after holding the money");
        show("Key order-C-300", payments.authorize("order-C-300", new PaymentRequest("C-300", 4200, USD, "card-ok")));

        bank.timeOutNext(ATTEMPTS, false);
        System.out.println("Example Bank will time out " + ATTEMPTS + " times in a row");
        PaymentRequest coat = new PaymentRequest("B-200", 3500, EUR, "card-ok");
        try {
            payments.authorize("order-B-200", coat);
        } catch (GatewayTimeoutException timeout) {
            show("Key order-B-200 (" + timeout.getMessage() + ")", payments.payment("P3"));
        }
        Payment coatPayment = payments.authorize("order-B-200", coat);
        show("The shop retries order-B-200", coatPayment);

        payments.capture(coatPayment.id(), 3500);
        bank.timeOutNext(1, true);
        show("Capture " + coatPayment.id() + ", then refund 10.00 EUR through a timeout", payments.refund(coatPayment.id(), 1000));
        try {
            payments.authorize("order-A-100", new PaymentRequest("A-100", 2500, USD, "card-ok"));
        } catch (IdempotencyKeyReusedException reused) {
            System.out.println("Key order-A-100 for 25.00 USD: " + reused.getMessage());
        }
        show("Key order-G-500", payments.authorize("order-G-500", new PaymentRequest("G-500", 1250, GBP, "card-ok")));
        System.out.println("AcmePay moved: " + String.join(", ", acme.moves()));
        System.out.println("Example Bank moved: " + String.join(", ", bank.moves()));
        System.out.println("Demo Wallet moved: " + String.join(", ", wallet.moves()));
    }

    private static void show(String action, Payment payment) {
        Currency currency = payment.request().currency();
        String detail = payment.declineReason()
                .map(reason -> " (" + reason + ")")
                .orElse(payment.capturedCents() == 0 ? ""
                        : ", captured " + amount(payment.capturedCents(), currency) + ", refunded "
                                + amount(payment.refundedCents(), currency));
        System.out.println(action + ": " + payment.id() + " for " + amount(payment.request().amountCents(), currency)
                + " via " + payment.provider() + " is " + payment.status() + detail);
    }

    private static String amount(long cents, Currency currency) {
        return String.format("%d.%02d %s", cents / 100, cents % 100, currency.getCurrencyCode());
    }
}
