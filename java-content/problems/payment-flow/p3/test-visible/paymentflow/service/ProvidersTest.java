package paymentflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Currency;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.gateway.AcmePayGateway;
import paymentflow.gateway.CurrencyRouter;
import paymentflow.gateway.ExampleBankGateway;
import paymentflow.model.Payment;
import paymentflow.model.PaymentRequest;
import paymentflow.model.PaymentStatus;
import paymentflow.thirdparty.AcmePayApi;
import paymentflow.thirdparty.ExampleBankApi;

@DisplayName("PaymentService with two providers, part 2")
class ProvidersTest {
    private static final Currency USD = Currency.getInstance("USD");
    private static final Currency EUR = Currency.getInstance("EUR");

    private final AcmePayApi acme = new AcmePayApi();
    private final ExampleBankApi bank = new ExampleBankApi();
    private final PaymentService payments = new PaymentService(
            Map.of("acmepay", new AcmePayGateway(acme), "examplebank", new ExampleBankGateway(bank)),
            new CurrencyRouter(Map.of(EUR, "examplebank"), "acmepay"));

    @Test
    @DisplayName("a payment in euros goes to Example Bank, and one in dollars goes to AcmePay")
    void routesByCurrency() {
        Payment euros = payments.authorize(request(EUR, 3500, "card-ok"));
        Payment dollars = payments.authorize(request(USD, 2000, "card-ok"));

        assertEquals("examplebank", euros.provider());
        assertEquals("acmepay", dollars.provider());
        assertEquals(List.of("reserve 35.00 EUR for P1 as EB-1"), bank.moves());
        assertEquals(List.of("hold 2000 for P2 as ACME-1"), acme.moves());
    }

    @Test
    @DisplayName("capture and refund go to the provider that authorized the payment")
    void laterCallsFollowTheProvider() {
        Payment euros = payments.authorize(request(EUR, 3500, "card-ok"));

        payments.capture(euros.id(), 3500);
        payments.refund(euros.id(), 1000);

        assertEquals(
                List.of("reserve 35.00 EUR for P1 as EB-1", "collect 35.00 from EB-1", "return 10.00 from EB-1 as P1-R1"),
                bank.moves());
        assertEquals(List.of(), acme.moves());
    }

    @Test
    @DisplayName("the Example Bank adapter turns cents into a decimal amount")
    void decimalAmounts() {
        payments.authorize(request(EUR, 1234, "card-ok"));

        assertEquals(List.of("reserve 12.34 EUR for P1 as EB-1"), bank.moves());
    }

    @Test
    @DisplayName("a refusal from Example Bank becomes a DECLINED payment with the bank's reason")
    void bankRefusal() {
        Payment payment = payments.authorize(request(EUR, 999, ExampleBankApi.REFUSED_CARD));

        assertEquals(PaymentStatus.DECLINED, payment.status());
        assertEquals(Optional.of("do not honor"), payment.declineReason());
    }

    @Test
    @DisplayName("a decline from AcmePay becomes a DECLINED payment with AcmePay's message")
    void acmeDecline() {
        Payment payment = payments.authorize(request(USD, 999, AcmePayApi.DECLINED_CARD));

        assertEquals(PaymentStatus.DECLINED, payment.status());
        assertEquals(Optional.of("insufficient funds"), payment.declineReason());
    }

    @Test
    @DisplayName("a payment captured and refunded through AcmePay settles and gives back from its hold")
    void acmeCaptureAndRefund() {
        Payment dollars = payments.authorize(request(USD, 2000, "card-ok"));

        payments.capture(dollars.id(), 2000);
        Payment refunded = payments.refund(dollars.id(), 500);

        assertEquals(500, refunded.refundedCents());
        assertEquals(
                List.of("hold 2000 for P1 as ACME-1", "settle 2000 from ACME-1", "give back 500 from ACME-1 as P1-R1"),
                acme.moves());
    }

    private static PaymentRequest request(Currency currency, long amountCents, String card) {
        return new PaymentRequest("B-200", amountCents, currency, card);
    }
}
